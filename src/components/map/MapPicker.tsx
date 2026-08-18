import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { Text } from '@/components/ui';
import { useTheme } from '@/theme';

/** Azadi Tower, Tehran — a neutral default when the user has no location yet. */
export const DEFAULT_COORDS = { lat: 35.6997, lng: 51.3381 };

export type Coords = { lat: number; lng: number };

export type MapPickerHandle = {
  /** Recentre the map and move the marker. */
  moveTo: (coords: Coords) => void;
};

export type MapPickerProps = {
  value: Coords | null;
  onChange: (coords: Coords) => void;
};

/**
 * Google Maps needs an API key and is unreliable from Iran, so this uses
 * Leaflet with OpenStreetMap tiles rendered inside a WebView.
 *
 * Leaflet itself loads from a CDN — if that request fails the WebView shows a
 * message and the caller's manual lat/lng fallback stays available.
 */
function buildHtml(initial: Coords): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; padding: 0; }
  #err {
    display: none; position: absolute; inset: 0; z-index: 9999;
    align-items: center; justify-content: center; text-align: center;
    font-family: sans-serif; font-size: 14px; color: #546666;
    background: #EFF3F3; padding: 24px;
  }
</style>
</head>
<body>
<div id="map"></div>
<div id="err">نقشه بارگذاری نشد. اتصال اینترنت را بررسی کنید.</div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  function send(payload) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    }
  }

  if (typeof L === 'undefined') {
    document.getElementById('err').style.display = 'flex';
    send({ type: 'error' });
  } else {
    var start = [${initial.lat}, ${initial.lng}];
    var map = L.map('map', { zoomControl: false }).setView(start, 15);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    L.control.zoom({ position: 'topleft' }).addTo(map);

    var marker = L.marker(start, { draggable: true }).addTo(map);

    function report() {
      var p = marker.getLatLng();
      send({ type: 'move', lat: p.lat, lng: p.lng });
    }

    marker.on('dragend', report);
    map.on('click', function (e) {
      marker.setLatLng(e.latlng);
      report();
    });

    // Called from React Native.
    window.moveTo = function (lat, lng) {
      marker.setLatLng([lat, lng]);
      map.setView([lat, lng], 16);
      report();
    };

    send({ type: 'ready' });
  }
</script>
</body>
</html>`;
}

export const MapPicker = forwardRef<MapPickerHandle, MapPickerProps>(
  function MapPicker({ value, onChange }, ref) {
    const t = useTheme();
    const webRef = useRef<WebView>(null);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);

    // The HTML is built once with the initial position; later updates go
    // through injectJavaScript so the WebView never reloads mid-interaction.
    const htmlRef = useRef(buildHtml(value ?? DEFAULT_COORDS));

    useImperativeHandle(ref, () => ({
      moveTo: (coords) => {
        webRef.current?.injectJavaScript(
          `window.moveTo && window.moveTo(${coords.lat}, ${coords.lng}); true;`,
        );
      },
    }));

    const onMessage = (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data) as {
          type: string;
          lat?: number;
          lng?: number;
        };

        if (data.type === 'ready') setReady(true);
        if (data.type === 'error') setFailed(true);
        if (data.type === 'move' && data.lat != null && data.lng != null) {
          onChange({ lat: data.lat, lng: data.lng });
        }
      } catch {
        /* ignore malformed messages */
      }
    };

    return (
      <View style={{ flex: 1, backgroundColor: t.colors.surfaceAlt }}>
        <WebView
          ref={webRef}
          originWhitelist={['*']}
          source={{ html: htmlRef.current }}
          onMessage={onMessage}
          onError={() => setFailed(true)}
          javaScriptEnabled
          domStorageEnabled
          style={{ flex: 1, opacity: ready ? 1 : 0 }}
        />

        {!ready && !failed ? (
          <View
            style={{
              ...StyleSheetAbsolute,
              alignItems: 'center',
              justifyContent: 'center',
              gap: t.spacing.xs,
            }}
          >
            <ActivityIndicator size="large" color={t.colors.primary} />
            <Text variant="caption" tone="muted">
              در حال بارگذاری نقشه...
            </Text>
          </View>
        ) : null}
      </View>
    );
  },
);

const StyleSheetAbsolute = {
  position: 'absolute' as const,
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
};