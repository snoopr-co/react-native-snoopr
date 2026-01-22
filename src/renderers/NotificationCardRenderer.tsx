import React from 'react';
import { View, Text, Image, ViewStyle, TextStyle } from 'react-native';
import { useScaledElement } from '../hooks/useScaledElement';
import type { NotificationCardElement } from '../types/elements';

interface NotificationCardRendererProps {
  element: NotificationCardElement;
}

/**
 * NotificationCardRenderer - Renders a mock OS notification card
 *
 * Supports:
 * - App icon and name
 * - Title and body text
 * - Timestamp
 * - Customizable colors and styling
 */
export function NotificationCardRenderer({ element }: NotificationCardRendererProps) {
  const scaled = useScaledElement(element);

  if (element.hidden) {
    return null;
  }

  const scaleFactor = scaled.width / element.width;
  const borderRadius = element.borderRadius * scaleFactor;
  const padding = 12 * scaleFactor;
  const iconSize = 20 * scaleFactor;
  const titleFontSize = 14 * scaleFactor;
  const bodyFontSize = 13 * scaleFactor;
  const metaFontSize = 11 * scaleFactor;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: scaled.x,
    top: scaled.y,
    width: scaled.width,
    height: scaled.height,
    opacity: element.opacity,
    backgroundColor: element.backgroundColor,
    borderRadius,
    padding,
  };

  const headerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: padding / 2,
  };

  const appNameStyle: TextStyle = {
    fontSize: metaFontSize,
    color: element.timeColor,
    marginLeft: padding / 2,
    flex: 1,
  };

  const timeStyle: TextStyle = {
    fontSize: metaFontSize,
    color: element.timeColor,
  };

  const titleStyle: TextStyle = {
    fontSize: titleFontSize,
    fontWeight: '600',
    color: element.titleColor,
    marginBottom: 2,
  };

  const bodyStyle: TextStyle = {
    fontSize: bodyFontSize,
    color: element.bodyColor,
    lineHeight: bodyFontSize * 1.3,
  };

  return (
    <View style={containerStyle}>
      <View style={headerStyle}>
        {element.appIcon ? (
          <Image
            source={{ uri: element.appIcon }}
            style={{ width: iconSize, height: iconSize, borderRadius: iconSize / 4 }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: iconSize,
              height: iconSize,
              borderRadius: iconSize / 4,
              backgroundColor: '#6366f1',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: iconSize * 0.5, fontWeight: '700' }}>
              {element.appName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={appNameStyle} numberOfLines={1}>
          {element.appName}
        </Text>
        <Text style={timeStyle}>{element.time}</Text>
      </View>
      <Text style={titleStyle} numberOfLines={1}>
        {element.title}
      </Text>
      <Text style={bodyStyle} numberOfLines={2}>
        {element.body}
      </Text>
    </View>
  );
}
