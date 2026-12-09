// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/badge.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { styled } from 'park-ui-admin-kit/jsx';
import { badge } from 'park-ui-admin-kit/recipes';
import type { ComponentProps } from 'react';

export type BadgeProps = ComponentProps<typeof Badge>;
export const Badge = styled(ark.div, badge);
