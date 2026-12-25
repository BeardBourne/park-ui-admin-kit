// Ported from react-admin's ra-ui-materialui 5.15.7 (https://github.com/marmelab/react-admin), MIT:
// `TabbedShowLayout`, `TabbedShowLayoutTabs` and `Tab`, on Ark Tabs.
import { css, cx } from 'park-ui-admin-kit/css';
import type { TabsVariantProps } from 'park-ui-admin-kit/recipes';
import {
  OptionalRecordContextProvider,
  type RaRecord,
  useLocation,
  useNavigate,
  useParams,
  useRecordContext,
  useRouterProvider,
  useSplatPathBase,
  useTranslate,
} from 'ra-core';
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import * as Tabs from '../ui/tabs';

const root = css({ alignItems: 'stretch' });
// The tab list spans the whole row, so its line runs under `tabsEnd` too.
const tabRow = css({
  alignItems: 'center',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
});
// Tabs that do not fit, on a phone, are one row that scrolls sideways; a label never breaks.
const tabList = css({
  gridColumn: '1 / -1',
  gridRow: '1',
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollbarWidth: 'none',
});
const tabTrigger = css({ flexShrink: '0', whiteSpace: 'nowrap' });
const tabsEndClass = css({
  alignItems: 'center',
  display: 'flex',
  gap: '2',
  gridColumn: '2',
  gridRow: '1',
  pb: '1',
});
const tabBody = css({ display: 'flex', flexDirection: 'column', gap: '4' });

/** react-admin's `getShowLayoutTabFullPath`: the tab's `path`, else its index, with the first tab at `''`. */
const getShowLayoutTabFullPath = ({ path }: TabProps, index: number) =>
  path ?? (index === 0 ? '' : String(index));

const firstSegment = (splat: string) => splat.split('/')[0] ?? '';

// At the router's root the splat's base is `''`, which navigates nowhere.
const pathnameOf = (base: string, path: string) =>
  path !== '' ? `${base}/${path}` : base === '' ? '/' : base;

function TabLabel({ label, count, icon }: TabProps) {
  const translate = useTranslate();
  const text =
    typeof label === 'string' ? translate(label, { _: label }) : label;
  // One element, so the trigger's flex gap doesn't split 「Comments (3)」 apart.
  return (
    <>
      {icon}
      {count === undefined ? (
        text
      ) : (
        <span>
          {text} ({count})
        </span>
      )}
    </>
  );
}

/** Brings the selected tab into the middle of a row that is wider than its place. */
const useSelectedTabInView = (selected: number) => {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>(
      '[role=tab][aria-selected=true]'
    );
    if (row && tab) {
      row.scrollTo({
        left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2,
      });
    }
  }, [selected]);
  return list;
};

interface TabsViewProps extends Omit<TabbedShowLayoutProps, 'children'> {
  tabs: ReadonlyArray<ReactElement<TabProps>>;
  paths: ReadonlyArray<string>;
  selectedPath: string;
  onSelect: (path: string) => void;
}

function TabsView({
  className,
  size,
  tabsEnd,
  variant,
  tabs,
  paths,
  selectedPath,
  onSelect,
}: TabsViewProps) {
  const found = paths.indexOf(selectedPath);
  const selected = found === -1 ? 0 : found;
  const selectedTabsEnd = tabs[selected]?.props.tabsEnd;
  const hasTabsEnd = !isEmptyNode(selectedTabsEnd) || !isEmptyNode(tabsEnd);
  const list = useSelectedTabInView(selected);

  return (
    <Tabs.Root
      className={cx(root, className)}
      value={String(selected)}
      onValueChange={(details) => onSelect(paths[Number(details.value)] ?? '')}
      variant={variant}
      size={size}
      lazyMount
      unmountOnExit
    >
      <div className={tabRow}>
        <Tabs.List ref={list} className={tabList}>
          {tabs.map((tab, index) => (
            <Tabs.Trigger
              key={tab.key ?? index}
              value={String(index)}
              disabled={tab.props.disabled}
              className={cx(tabTrigger, tab.props.className)}
            >
              <TabLabel {...tab.props} />
            </Tabs.Trigger>
          ))}
          <Tabs.Indicator />
        </Tabs.List>
        {hasTabsEnd ? (
          <div className={tabsEndClass}>
            {selectedTabsEnd}
            {tabsEnd}
          </div>
        ) : null}
      </div>
      {tabs.map((tab, index) => (
        <Tabs.Content key={tab.key ?? index} value={String(index)}>
          {tab}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

type TabsSelectionProps = Omit<TabsViewProps, 'selectedPath' | 'onSelect'>;

/** Inside react-admin's `<Route path="/*">`: the splat is the selected tab's path, as in `TabbedShowLayoutTabs`. */
function LocationTabs(props: TabsSelectionProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const splatPathBase = useSplatPathBase();
  const splat = useParams()['*'] ?? '';
  return (
    <TabsView
      {...props}
      selectedPath={firstSegment(splat)}
      onSelect={(path) => {
        props.onValueChange?.(path);
        navigate(
          {
            pathname: pathnameOf(splatPathBase, path),
            search: location.search,
          },
          // The page stays, whatever its path says.
          { state: { _scrollToTop: false } }
        );
      }}
    />
  );
}

function LocalTabs(props: TabsSelectionProps) {
  const { value, onValueChange } = props;
  const [localPath, setLocalPath] = useState(props.paths[0] ?? '');
  return (
    <TabsView
      {...props}
      selectedPath={value ?? localPath}
      onSelect={(path) => {
        onValueChange?.(path);
        if (value === undefined) {
          setLocalPath(path);
        }
      }}
    />
  );
}

/**
 * A show page's fields split into tabs, on Ark Tabs. Each `TabbedShowLayout.Tab` is one tab; the selected one is in
 * the URL (`/posts/1/show/comments`) unless `syncWithLocation` is false, so a reload or Back keeps it. Renders nothing
 * until the record is loaded.
 *
 * Beyond react-admin: `tabsEnd` (on the layout and on each tab), `value` / `onValueChange` for an app that keeps the
 * selected tab itself, and Park UI's `variant` / `size`.
 *
 * @example
 * <Show>
 *   <TabbedShowLayout tabsEnd={<ExportButton />}>
 *     <TabbedShowLayout.Tab label="Summary">
 *       <RecordField source="title" />
 *     </TabbedShowLayout.Tab>
 *     <TabbedShowLayout.Tab
 *       label="resources.posts.tabs.comments"
 *       path="comments"
 *       count={<ReferenceManyCount reference="comments" target="post_id" />}
 *       tabsEnd={<CreateCommentButton />}
 *     >
 *       <ReferenceManyField reference="comments" target="post_id">…</ReferenceManyField>
 *     </TabbedShowLayout.Tab>
 *   </TabbedShowLayout>
 * </Show>
 */
export function TabbedShowLayout(props: TabbedShowLayoutProps) {
  const { children, syncWithLocation = true, value } = props;
  const { Routes, Route } = useRouterProvider();
  const record = useRecordContext(props);
  const tabs = Children.toArray(children).filter((child) =>
    isValidElement<TabProps>(child)
  );
  const selection = {
    ...props,
    tabs,
    paths: tabs.map((tab, index) => getShowLayoutTabFullPath(tab.props, index)),
  };

  return record === undefined || tabs.length === 0 ? null : (
    <OptionalRecordContextProvider value={props.record}>
      {syncWithLocation && value === undefined ? (
        <Routes>
          <Route path="/*" element={<LocationTabs {...selection} />} />
        </Routes>
      ) : (
        <LocalTabs {...selection} />
      )}
    </OptionalRecordContextProvider>
  );
}

/** One tab of a `TabbedShowLayout`: its fields, in a column. The layout reads its other props for the tab itself. */
function Tab({ children, contentClassName }: TabProps) {
  return <div className={cx(tabBody, contentClassName)}>{children}</div>;
}

TabbedShowLayout.Tab = Tab;

export { Tab };

export interface TabbedShowLayoutProps extends Pick<
  TabsVariantProps,
  'variant' | 'size'
> {
  children: ReactNode;
  className?: string;
  /** Default: the record context. */
  record?: RaRecord;
  /** Keeps the selected tab in the URL. Default `true`. */
  syncWithLocation?: boolean;
  /** At the end of the tab row, whichever tab is selected; after the selected tab's own `tabsEnd`. */
  tabsEnd?: ReactNode;
  /** The selected tab's `path` (its index for a tab without one, `''` for the first), when the app keeps it itself. */
  value?: string;
  /** Called with the `path` of the tab the user selects, as `value` reads it. */
  onValueChange?: (path: string) => void;
}

export interface TabProps {
  children?: ReactNode;
  /** On the tab itself, as in react-admin; `contentClassName` is on its content. */
  className?: string;
  contentClassName?: string;
  /** A translation key or the text itself, or any element. */
  label: ReactNode;
  /** Before the label. */
  icon?: ReactElement;
  /** The tab's URL segment under the show page. Default: its index, and the show page's own URL for the first tab. */
  path?: string;
  /** Shown after the label in parentheses, e.g. `<ReferenceManyCount>`: 「Comments (3)」. */
  count?: ReactNode;
  /** At the end of the tab row while this tab is selected, e.g. a button that adds to this tab's list. */
  tabsEnd?: ReactNode;
  disabled?: boolean;
}
