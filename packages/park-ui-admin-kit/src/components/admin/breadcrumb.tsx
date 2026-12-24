// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { css, cx } from 'park-ui-admin-kit/css';
import { EllipsisIcon } from 'lucide-react';
import { Translate, useTranslate } from 'ra-core';
import {
  Children,
  type ComponentProps,
  Fragment,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { useIsMobile } from '../../hooks/use-mobile';
import * as BaseBreadcrumb from '../ui/breadcrumb';
import { Button, IconButton } from '../ui/button';
import { CloseButton } from '../ui/close-button';
import * as Dialog from '../ui/dialog';
import { Separator } from '../ui/separator';

const divider = css({ h: '4', mr: '4' });
// One line, in which the page's own name is the part that is cut short.
const trail = css({ minW: '0' });
const trailList = css({ whiteSpace: 'nowrap' });
const pageItem = css({ minW: '0' });
const pageName = css({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});
const drawerList = css({
  display: 'grid',
  gap: '1',
  listStyle: 'none',
  m: '0',
  p: '0',
});

const subscribeNever = () => () => undefined;
const getBreadcrumbPortal = () => document.getElementById('breadcrumb');
const getServerPortal = () => null;

const useBreadcrumbPortal = () =>
  useSyncExternalStore(subscribeNever, getBreadcrumbPortal, getServerPortal);

/**
 * The items, separated, where it is rendered; on mobile, all but the last fold into a dialog.
 *
 * @package
 */
export function BreadcrumbTrail({ children, className, ref }: BreadcrumbProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const translate = useTranslate();
  const items = Children.toArray(children);
  return (
    <BaseBreadcrumb.Root
      ref={ref}
      className={cx(trail, className)}
      aria-label={translate('ra_park_ui.layout.breadcrumb', {
        _: 'breadcrumb',
      })}
    >
      <BaseBreadcrumb.List className={trailList}>
        {isMobile && items.length > 2 ? (
          <Fragment>
            <BaseBreadcrumb.Item>
              <Dialog.Root
                open={open}
                onOpenChange={(details) => setOpen(details.open)}
              >
                <Dialog.Trigger asChild>
                  <IconButton
                    variant="plain"
                    colorPalette="gray"
                    size="xs"
                    aria-label={translate(
                      'ra.navigation.breadcrumb_drawer_title',
                      { _: 'Navigate to' }
                    )}
                  >
                    <EllipsisIcon />
                  </IconButton>
                </Dialog.Trigger>
                <Portal>
                  <Dialog.Backdrop />
                  <Dialog.Positioner>
                    <Dialog.Content>
                      <Dialog.Header>
                        <Dialog.Title>
                          <Translate i18nKey="ra.navigation.breadcrumb_drawer_title">
                            Navigate to
                          </Translate>
                        </Dialog.Title>
                        <Dialog.Description>
                          <Translate i18nKey="ra.navigation.breadcrumb_drawer_instructions">
                            Select a page to navigate to.
                          </Translate>
                        </Dialog.Description>
                      </Dialog.Header>
                      <Dialog.Body>
                        <ol className={drawerList}>{items.slice(0, -1)}</ol>
                      </Dialog.Body>
                      <Dialog.Footer>
                        <Dialog.CloseTrigger asChild>
                          <Button variant="outline">
                            <Translate i18nKey="ra.action.close">
                              Close
                            </Translate>
                          </Button>
                        </Dialog.CloseTrigger>
                      </Dialog.Footer>
                      <Dialog.CloseTrigger asChild>
                        <CloseButton />
                      </Dialog.CloseTrigger>
                    </Dialog.Content>
                  </Dialog.Positioner>
                </Portal>
              </Dialog.Root>
            </BaseBreadcrumb.Item>
            <BaseBreadcrumb.Separator />
            {items.slice(-1)}
          </Fragment>
        ) : (
          items.map((child, index) => (
            <Fragment key={index}>
              {child}
              {index < items.length - 1 ? <BaseBreadcrumb.Separator /> : null}
            </Fragment>
          ))
        )}
      </BaseBreadcrumb.List>
    </BaseBreadcrumb.Root>
  );
}

/** The page header's breadcrumb: rendered into the layout's `#breadcrumb` slot, nothing outside a `Layout`. */
export function Breadcrumb({ children, ref }: BreadcrumbProps) {
  const breadcrumbPortal = useBreadcrumbPortal();
  if (!breadcrumbPortal) {
    return null;
  }
  return createPortal(
    <>
      <Separator orientation="vertical" className={divider} />
      <BreadcrumbTrail ref={ref}>{children}</BreadcrumbTrail>
    </>,
    breadcrumbPortal
  );
}

const BreadcrumbItem = BaseBreadcrumb.Item;

/** The current page: the last, unlinked breadcrumb. */
function BreadcrumbPage({ children, ...props }: ComponentProps<'span'>) {
  return (
    <BaseBreadcrumb.Item className={pageItem}>
      <BaseBreadcrumb.Link asChild aria-current="page" className={pageName}>
        <span {...props}>{children}</span>
      </BaseBreadcrumb.Link>
    </BaseBreadcrumb.Item>
  );
}

Breadcrumb.Item = BreadcrumbItem;
Breadcrumb.PageItem = BreadcrumbPage;

export { BreadcrumbItem, BreadcrumbPage };

export type BreadcrumbProps = ComponentProps<'nav'>;
