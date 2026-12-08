import { AppPath } from 'twenty-shared/types';

import { type PaneRoute } from '@/app/routing/split-view/types/PaneRoute';

export const isSplitViewPaneRoute = ({ routePath }: PaneRoute) =>
  routePath === AppPath.RecordIndexPage || routePath === AppPath.RecordShowPage;
