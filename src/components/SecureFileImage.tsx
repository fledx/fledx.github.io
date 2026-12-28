import React, { useEffect, useState } from 'react';
import {
  fetchSecureFileBlobUrl,
  getSecureFileUrl,
  isUsingAppsScriptBackend,
} from '../services/fledxClient.ts';

export type FileAccessScope = 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic' | 'public';

interface SecureFileImageProps {
  fileId?: unknown;
  scope: 'rider' | 'admin' | 'forms' | 'mechanic' | 'oil-mechanic' | 'public';
  alt: string;
  className?: string;
  fallbackSrc?: string;
  hideOnError?: boolean;
}

export const SecureFileImage: React.FC<SecureFileImageProps> = ({
  fileId,
  scope,
  alt,
  className = '',
  fallbackSrc,
  hideOnError = false,
}) => {
  const cleanId = String(fileId || '').trim();
  const isGas = isUsingAppsScriptBackend();
  const [src, setSrc] = useState<string>(() => {
    if (!cleanId) return fallbackSrc || '';
    if (!isGas) return getSecureFileUrl(cleanId, scope as 'admin' | 'rider' | 'mechanic' | 'forms' | 'oil-mechanic');
    return fallbackSrc || '';
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    setFailed(false);

    if (!cleanId) {
      setSrc(fallbackSrc || '');
      return;
    }

    if (!isGas) {
      setSrc(getSecureFileUrl(cleanId, scope as 'admin' | 'rider' | 'mechanic' | 'forms' | 'oil-mechanic'));
      return;
    }

    if (fallbackSrc) setSrc(fallbackSrc);

    fetchSecureFileBlobUrl(cleanId, scope === 'public' ? 'admin' : (scope as 'admin' | 'rider' | 'mechanic' | 'forms' | 'oil-mechanic'))
      .then((blobUrl) => {
        if (!active) {
          URL.revokeObjectURL(blobUrl);
          return;
        }
        objectUrl = blobUrl;
        setSrc(blobUrl);
      })
      .catch(() => {
        if (!active) return;
        if (fallbackSrc) {
          setSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [cleanId, scope, fallbackSrc, isGas]);

  if (failed && hideOnError && !fallbackSrc) return null;
  if (!src) {
    return hideOnError ? null : (
      <div
        className={`${className} bg-slate-100 animate-pulse`}
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallbackSrc && src !== fallbackSrc) {
          setSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
    />
  );
};

export default SecureFileImage;
