// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/badge.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { styled } from 'ra-park-ui/jsx';
import { badge } from 'ra-park-ui/recipes';
import type { ComponentProps } from 'react';

export type BadgeProps = ComponentProps<typeof Badge>;
export const Badge = styled(ark.div, badge);
