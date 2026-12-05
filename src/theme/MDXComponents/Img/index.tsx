import React, {type ReactNode} from 'react';
import type {Props} from '@theme/MDXComponents/Img';
import ZoomableImage from '@site/src/components/ZoomableImage';

export default function MDXImg(props: Props): ReactNode {
  return <ZoomableImage {...props} />;
}
