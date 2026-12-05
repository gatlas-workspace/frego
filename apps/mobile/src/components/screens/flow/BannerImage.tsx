import { useState } from 'react';
import { Image, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { colors, radius } from '@/theme/tokens';

/** Bảng V32-QuangCao: khối banner cao 120, bo 24. */
const BANNER_H = 120;

const SVG_PREFIX = /^data:image\/svg\+xml(;charset=[^,;]+)?(;base64)?,/i;

/** Đọc SVG từ data URL (ảnh banner mẫu ở DEMO). Ảnh thật doanh nghiệp tải lên là JPG/PNG/WebP. */
function svgFromDataUrl(uri: string): string | null {
  const m = uri.match(SVG_PREFIX);
  if (!m) return null;
  const payload = uri.slice(m[0].length);
  try {
    return m[2] ? atob(payload) : decodeURIComponent(payload);
  } catch {
    return null;
  }
}

/**
 * Ảnh banner cao 120, bo 24 (cắt giữa, phủ kín). Image của React Native trên iOS/Android không vẽ được SVG nên SVG dùng SvgXml.
 * Ảnh lỗi → khối màu nền (nội dung chữ của banner vẫn hiện bên dưới).
 */
export function BannerImage({ uri, label }: { uri: string; label: string }) {
  const [w, setW] = useState(0);
  const [failed, setFailed] = useState(false);
  const h = BANNER_H;
  const xml = svgFromDataUrl(uri);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ width: '100%', height: BANNER_H, borderRadius: radius.feature, overflow: 'hidden', backgroundColor: colors.deal }}
    >
      {failed || !w ? null : xml ? (
        <SvgXml xml={xml} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <Image source={{ uri }} style={{ width: w, height: h }} resizeMode="cover" onError={() => setFailed(true)} />
      )}
    </View>
  );
}
