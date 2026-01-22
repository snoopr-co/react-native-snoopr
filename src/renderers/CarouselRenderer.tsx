import React, { useState, useRef } from 'react';
import {
  View,
  Image,
  ScrollView,
  ViewStyle,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import type { CarouselElement } from '../types/elements';

interface CarouselRendererProps {
  element: CarouselElement;
}

/**
 * CarouselRenderer - Renders horizontal scrollable images/cards
 *
 * Supports:
 * - Horizontal scroll with snap-to-item
 * - Pagination dots
 * - Configurable item dimensions and gap
 * - Customizable styling
 */
export function CarouselRenderer({ element }: CarouselRendererProps) {
  const scaled = useScaledElement(element);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const itemWidth = element.itemWidth * scaleFactor;
  const itemHeight = element.itemHeight * scaleFactor;
  const gap = element.gap * scaleFactor;
  const borderRadius = element.borderRadius * scaleFactor;
  const dotSize = 8 * scaleFactor;
  const dotGap = 6 * scaleFactor;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (itemWidth + gap));
    setActiveIndex(Math.max(0, Math.min(index, element.items.length - 1)));
  };

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
  };

  const dotsContainerStyle: ViewStyle = {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: gap,
  };

  return (
    <View style={containerStyle}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + gap}
        decelerationRate="fast"
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingHorizontal: (scaled.width - itemWidth) / 2,
        }}
      >
        {element.items.map((item, index) => (
          <View
            key={item.id}
            style={{
              width: itemWidth,
              height: itemHeight,
              marginRight: index < element.items.length - 1 ? gap : 0,
              borderRadius,
              overflow: 'hidden',
            }}
          >
            {item.src ? (
              <Image
                source={{ uri: item.src }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#27273a',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              />
            )}
          </View>
        ))}
      </ScrollView>
      {element.showDots && element.items.length > 1 && (
        <View style={dotsContainerStyle}>
          {element.items.map((item, index) => (
            <View
              key={item.id}
              style={{
                width: dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                backgroundColor:
                  index === activeIndex ? element.dotColorActive : element.dotColor,
                marginHorizontal: dotGap / 2,
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
}
