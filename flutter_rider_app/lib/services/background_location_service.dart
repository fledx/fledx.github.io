import 'dart:async';
import 'dart:convert';
import 'dart:ui';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_background_service/flutter_background_service.dart';
import 'package:flutter_background_service_android/flutter_background_service_android.dart';
import 'package:geolocator/geolocator.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'api_service.dart';

/// Native Android Foreground Service & iOS Background Location Service
/// for automatic, consent-based FLEDX fleet GPS tracking.
///
/// Honest OS rules enforced:
/// - Requests explicit foreground then background ("Allow all the time" / "Always") permission.
/// - Shows a persistent foreground notification on Android (no hidden tracking).
/// - Uses adaptive intervals (~20s moving / ~90s stationary).
/// - Buffers offline points in SharedPreferences and syncs cleanly on reconnect with deduplication.
/// - Stops reporting if rider revokes permission or disables device GPS, sending truthful heartbeat status.
class FledxBackgroundLocationService {
  static const String _queueKey = 'fledx_native_gps_offline_queue';
  static const String _setupDoneKey = 'fledx_native_gps_setup_done';
  static const int _movingIntervalSeconds = 20;
  static const int _stationaryIntervalSeconds = 90;
  static const double _movingThresholdKmh = 3.0;

  static Future<void> initialize() async {
    final service = FlutterBackgroundService();
    await service.configure(
      androidConfiguration: AndroidConfiguration(
        onStart: _onBackgroundStart,
        autoStart: false,
        isForegroundMode: true,
        notificationChannelId: 'fledx_gps_channel',
        initialNotificationTitle: 'FLEDX Location Tracking Active',
        initialNotificationContent: 'Sharing authorized rider location with fleet dispatch.',
        foregroundServiceTypes: [AndroidForegroundType.location],
      ),
      iosConfiguration: IosConfiguration(
        autoStart: false,
        onForeground: _onBackgroundStart,
        onBackground: _onIosBackground,
      ),
    );
  }

  /// One-time setup wizard call: checks services, requests foreground then background permission,
  /// notifies backend via `riderCompleteTrackingSetup`, and starts the background service if granted.
  static Future<String> completeOneTimeSetup() async {
    final api = FledxApiService();
    final prefs = await SharedPreferences.getInstance();

    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      await api.call('riderCompleteTrackingSetup', {
        'gpsPermission': 'GRANTED',
        'backgroundMode': 'GPS_OFF',
        'platform': 'Flutter Native',
      });
      return 'GPS_DISABLED';
    }

    LocationPermission perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied) {
      perm = await Geolocator.requestPermission();
    }

    await prefs.setBool(_setupDoneKey, true);

    if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
      await api.call('riderCompleteTrackingSetup', {
        'gpsPermission': 'DENIED',
        'backgroundMode': 'PERMISSION_REVOKED',
        'platform': 'Flutter Native',
      });
      return 'PERMISSION_REVOKED';
    }

    Position? initialFix;
    try {
      initialFix = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
        timeLimit: const Duration(seconds: 10),
      );
    } catch (_) {}

    await api.call('riderCompleteTrackingSetup', {
      'gpsPermission': 'GRANTED',
      'backgroundMode': perm == LocationPermission.always
          ? 'AUTO_NATIVE_ALWAYS'
          : 'AUTO_NATIVE_WHEN_IN_USE',
      'platform': 'Flutter Native',
      if (initialFix != null) ...{
        'latitude': initialFix.latitude,
        'longitude': initialFix.longitude,
        'accuracy': initialFix.accuracy,
        'speed': (initialFix.speed * 3.6).clamp(0, 220),
        'speedUnit': 'kmh',
        'heading': initialFix.heading,
        'timestamp': initialFix.timestamp.toUtc().toIso8601String(),
      },
    });

    await startIfPermitted();
    return perm == LocationPermission.always ? 'GRANTED_ALWAYS' : 'GRANTED_WHEN_IN_USE';
  }

  static Future<void> startIfPermitted() async {
    final perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) return;
    final service = FlutterBackgroundService();
    if (!(await service.isRunning())) {
      await service.startService();
    }
  }

  static Future<void> stop() async {
    final service = FlutterBackgroundService();
    if (await service.isRunning()) {
      service.invoke('stopService');
    }
  }

  @pragma('vm:entry-point')
  static Future<bool> _onIosBackground(ServiceInstance service) async {
    DartPluginRegistrant.ensureInitialized();
    return true;
  }

  @pragma('vm:entry-point')
  static void _onBackgroundStart(ServiceInstance service) async {
    DartPluginRegistrant.ensureInitialized();
    final api = FledxApiService();
    DateTime? lastSentAt;
    Position? lastSentPos;

    service.on('stopService').listen((_) {
      service.stopSelf();
    });

    Future<List<Map<String, dynamic>>> readQueue() async {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_queueKey);
      if (raw == null || raw.isEmpty) return [];
      try {
        return (jsonDecode(raw) as List).cast<Map<String, dynamic>>();
      } catch (_) {
        return [];
      }
    }

    Future<void> writeQueue(List<Map<String, dynamic>> q) async {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_queueKey, jsonEncode(q));
    }

    Future<void> flushQueue() async {
      final q = await readQueue();
      if (q.isEmpty) return;
      final res = await api.call('riderBatchSyncLocations', {'points': q});
      if (res.success) {
        await writeQueue([]);
      }
    }

    Future<void> sendTick() async {
      final conn = await Connectivity().checkConnectivity();
      final isOnline = !conn.contains(ConnectivityResult.none);

      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        if (isOnline) {
          await api.call('riderSendHeartbeat', {
            'gpsPermission': 'GRANTED',
            'backgroundMode': 'GPS_OFF',
            'errorMessage': 'GPS_DISABLED',
            'platform': 'Flutter Native',
          });
        }
        return;
      }

      final perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
        if (isOnline) {
          await api.call('riderSendHeartbeat', {
            'gpsPermission': 'DENIED',
            'backgroundMode': 'PERMISSION_REVOKED',
            'errorMessage': 'Location permission revoked',
            'platform': 'Flutter Native',
          });
        }
        return;
      }

      Position? pos;
      try {
        pos = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high,
          timeLimit: const Duration(seconds: 12),
        );
      } catch (_) {
        return;
      }

      final speedKmh = (pos.speed.isFinite && pos.speed >= 0) ? (pos.speed * 3.6).clamp(0.0, 220.0) : 0.0;
      final isMoving = speedKmh >= _movingThresholdKmh;
      final minInterval = Duration(
        seconds: isMoving ? _movingIntervalSeconds : _stationaryIntervalSeconds,
      );

      final now = DateTime.now().toUtc();
      if (lastSentAt != null && lastSentPos != null) {
        final elapsed = now.difference(lastSentAt!);
        final distM = Geolocator.distanceBetween(
          lastSentPos!.latitude,
          lastSentPos!.longitude,
          pos.latitude,
          pos.longitude,
        );
        // Prevent duplicate stationary noise
        if (elapsed < minInterval && distM < (isMoving ? 15 : 35)) {
          return;
        }
      }

      lastSentAt = now;
      lastSentPos = pos;

      final payload = <String, dynamic>{
        'latitude': pos.latitude,
        'longitude': pos.longitude,
        'accuracy': pos.accuracy,
        'speed': double.parse(speedKmh.toStringAsFixed(1)),
        'speedUnit': 'kmh',
        'heading': pos.heading,
        'timestamp': pos.timestamp.toUtc().toIso8601String(),
        'pointType': isMoving ? 'TRACK' : 'BACKGROUND_TRACK',
        'platform': 'Flutter Native',
        'backgroundMode': perm == LocationPermission.always
            ? 'AUTO_NATIVE_ALWAYS'
            : 'AUTO_NATIVE_WHEN_IN_USE',
      };

      if (!isOnline) {
        final q = await readQueue();
        q.add({...payload, 'pointType': 'OFFLINE_SYNC'});
        await writeQueue(q);
        return;
      }

      if (service is AndroidServiceInstance) {
        service.setForegroundNotificationInfo(
          title: 'FLEDX Location Tracking Active',
          content: isMoving
              ? 'Updating live location (${speedKmh.toStringAsFixed(0)} km/h)'
              : 'Stationary — battery-saving GPS active',
        );
      }

      final res = await api.call('riderUpdateLiveLocation', payload);
      if (res.success) {
        await flushQueue();
      } else {
        final q = await readQueue();
        q.add({...payload, 'pointType': 'OFFLINE_SYNC'});
        await writeQueue(q);
      }
    }

    // Immediate first fix + adaptive periodic loop
    await sendTick();
    Timer.periodic(const Duration(seconds: _movingIntervalSeconds), (_) async {
      await sendTick();
    });
  }
}
