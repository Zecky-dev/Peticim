import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { Asset } from 'react-native-image-picker';
import { FittedImage, Icon } from '@components';
import colors from '@utils/colors';
import styles from './PhotoGrid.style';

const GAP = 10;
const LONG_PRESS_MS = 220;

type Photo = Pick<Asset, 'uri'>;

type PhotoGridProps = {
  photos: Photo[];
  onReorder: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  /** Dokunulan (sürüklenmeyen) fotoğraf. */
  onPressPhoto?: (index: number) => void;
  /** Sürükleme başlayınca/bitince; üstteki kaydırmayı kilitlemek için. */
  onDragStateChange?: (dragging: boolean) => void;
};

type ItemProps = {
  photo: Photo;
  index: number;
  count: number;
  size: number;
  columns: number;
  onReorder: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  onPressPhoto?: (index: number) => void;
  onDragStateChange?: (dragging: boolean) => void;
};

const slot = (index: number, size: number, columns: number) => ({
  x: (index % columns) * (size + GAP),
  y: Math.floor(index / columns) * (size + GAP),
});

const PhotoItem = ({
  photo,
  index,
  count,
  size,
  columns,
  onReorder,
  onRemove,
  onPressPhoto,
  onDragStateChange,
}: ItemProps) => {
  const start = slot(index, size, columns);
  const pos = useRef(new Animated.ValueXY(start)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [active, setActive] = useState(false);

  // Gesture callbacks always read the latest props through this ref.
  const latest = useRef({
    index,
    count,
    size,
    columns,
    onReorder,
    onPressPhoto,
    onDragStateChange,
  });
  latest.current = {
    index,
    count,
    size,
    columns,
    onReorder,
    onPressPhoto,
    onDragStateChange,
  };
  const dragging = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const origin = useRef({ x: 0, y: 0 });

  // Sıra değişince (sürüklenen hariç) yeni yuvasına kayar.
  useEffect(() => {
    if (dragging.current) return;
    Animated.spring(pos, {
      toValue: slot(index, size, columns),
      useNativeDriver: true,
      friction: 8,
      tension: 80,
    }).start();
  }, [index, size, columns, pos]);

  const finish = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!dragging.current) return;
    dragging.current = false;
    setActive(false);
    latest.current.onDragStateChange?.(false);
    Animated.parallel([
      Animated.spring(pos, {
        toValue: slot(
          latest.current.index,
          latest.current.size,
          latest.current.columns,
        ),
        useNativeDriver: true,
        friction: 8,
        tension: 80,
      }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !dragging.current,
      onPanResponderGrant: () => {
        const { index: i, size: s, columns: c } = latest.current;
        origin.current = slot(i, s, c);
        timer.current = setTimeout(() => {
          dragging.current = true;
          setActive(true);
          latest.current.onDragStateChange?.(true);
          Animated.spring(scale, {
            toValue: 1.06,
            useNativeDriver: true,
          }).start();
        }, LONG_PRESS_MS);
      },
      onPanResponderMove: (_, g) => {
        if (!dragging.current) {
          // Uzun basma tamamlanmadan parmak kayarsa sürükleme iptal.
          if (Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8) {
            if (timer.current) clearTimeout(timer.current);
            timer.current = null;
          }
          return;
        }
        const {
          count: n,
          size: s,
          index: current,
          columns: cols,
        } = latest.current;
        const x = origin.current.x + g.dx;
        const y = origin.current.y + g.dy;
        pos.setValue({ x, y });
        const rows = Math.ceil(n / cols);
        const col = Math.min(cols - 1, Math.max(0, Math.round(x / (s + GAP))));
        const row = Math.min(rows - 1, Math.max(0, Math.round(y / (s + GAP))));
        const target = Math.min(n - 1, row * cols + col);
        if (target !== current) latest.current.onReorder(current, target);
      },
      onPanResponderRelease: (_, g) => {
        const wasDragging = dragging.current;
        const moved = Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8;
        finish();
        if (!wasDragging && !moved)
          latest.current.onPressPhoto?.(latest.current.index);
      },
      onPanResponderTerminate: finish,
    }),
  ).current;

  return (
    <Animated.View
      {...responder.panHandlers}
      style={[
        styles.item,
        active && styles.itemActive,
        {
          width: size,
          height: size,
          zIndex: active ? 10 : 1,
          transform: [...pos.getTranslateTransform(), { scale }],
        },
      ]}
    >
      <FittedImage uri={photo.uri ?? ''} />
      <TouchableOpacity
        hitSlop={8}
        style={styles.remove}
        onPress={() => onRemove(index)}
      >
        <Icon name="close" size={16} color={colors.white} />
      </TouchableOpacity>
      {index === 0 && (
        <View style={styles.coverBadge}>
          <Icon name="star" size={13} color={colors.white} />
          <Text style={styles.coverBadgeText}>Kapak</Text>
        </View>
      )}
    </Animated.View>
  );
};

/** Fotoğrafları basılı tutup sürükleyerek sıralamayı sağlayan 2 sütunlu (tek fotoğrafta tam genişlik) ızgara. */
const PhotoGrid = ({
  photos,
  onReorder,
  onRemove,
  onPressPhoto,
  onDragStateChange,
}: PhotoGridProps) => {
  const [width, setWidth] = useState(0);
  // Tek fotoğraf tam genişlikte, birden fazlasında 2 sütun: fotoğraflar net görünsün.
  const columns = photos.length === 1 ? 1 : 2;
  const size = width ? (width - GAP * (columns - 1)) / columns : 0;
  const rows = Math.ceil(photos.length / columns);

  return (
    <View
      style={[
        styles.container,
        { height: rows ? rows * size + (rows - 1) * GAP : 0 },
      ]}
      onLayout={e => setWidth(e.nativeEvent.layout.width)}
    >
      {size > 0 &&
        photos.map((photo, i) => (
          <PhotoItem
            key={photo.uri ?? i}
            photo={photo}
            index={i}
            count={photos.length}
            size={size}
            columns={columns}
            onReorder={onReorder}
            onRemove={onRemove}
            onPressPhoto={onPressPhoto}
            onDragStateChange={onDragStateChange}
          />
        ))}
    </View>
  );
};

export default PhotoGrid;
