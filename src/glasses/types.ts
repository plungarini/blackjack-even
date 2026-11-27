import type { ImageContainerProperty, MenuContainerProperty } from '@evenrealities/even_hub_sdk';

export type ViewKey = 'count' | 'train' | 'strategy' | 'stats' | 'settings';

export interface HudTextDescriptor {
  containerID: number;
  containerName: string;
  xPosition: number;
  yPosition: number;
  width: number;
  height: number;
  paddingLength?: number;
  borderWidth?: number;
  borderRadius?: number;
  borderColor?: number;
  isEventCapture?: number;
  /** Stacking order. All containers on a page must set it; values are unique. */
  zOrderIndex: number;
  /** Text brightness 0-4 (omit = device default 4). */
  textColor?: number;
}

export interface HudLayoutDescriptor {
  key: string;
  textDescriptors: HudTextDescriptor[];
  imageObject?: ImageContainerProperty[];
  /** Contextual menu. Re-sent on every create/rebuild: omitting it on a rebuild clears it. */
  menu?: MenuContainerProperty;
}

export interface HudRenderState {
  layout: HudLayoutDescriptor;
  textContents: Record<string, string>;
}

export interface View {
  readonly key: ViewKey;
  layout(): HudLayoutDescriptor;
  contents(): Record<string, string>;
  enter?(): void;
  exit?(): void;
  handleEvent(event: import('@evenrealities/even_hub_sdk').EvenHubEvent): void;
}
