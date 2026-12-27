"use client";

import { Icon } from "@iconify/react";
import { iconifyIdForEquipment } from "@/lib/equipmentIcons";

/**
 * @param {{ code?: string|null, featureKey?: string|null, size?: number, sx?: object }} props
 */
export default function EquipmentIcon({ code, featureKey = null, size = 22, sx = {} }) {
  const icon = iconifyIdForEquipment(code, featureKey);

  return (
    <Icon
      icon={icon}
      width={size}
      height={size}
      style={{ display: "block", flexShrink: 0, ...sx }}
      aria-hidden
    />
  );
}