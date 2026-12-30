import { useState, lazy, Suspense, useMemo, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from 'invin-uix/ui/button';
import { Badge } from 'invin-uix/ui/badge';
import { Spinner } from 'invin-uix/ui/spinner';
import { Menu } from 'invin-uix/ui/menu';
import { Topbar } from 'invin-uix/ui/topbar';
import { Sidebar } from 'invin-uix/ui/sidebar';
import { CentralizedSearch, CentralizedSearchTrigger } from 'invin-uix/ui/centralized-search';
import { 
  Sun, Moon, House, BookOpen, Palette, SquaresFour, TextAa, 
  TextT, PaintBrush, 
  Textbox, ListChecks, NavigationArrow, Bell, Stack, GridFour, Wrench,
  CursorClick, Tag, UserCircle, Cards, Equals, Warning, WarningCircle, CircleNotch,
  CaretCircleRight, Table, ChartBar, MagnifyingGlass, Copy, BracketsCurly, List,
  Clock, Code, Terminal, Key, Keyboard, SlidersHorizontal, CalendarCheck, GitBranch, Timer,
  PencilSimple, Globe, At, ArrowsLeftRight, ChatCircle, Sparkle, Rows,
  BookmarkSimple, ArrowUp, ArrowsClockwise,
} from 'invin-uix/ui/icons';
import { Tooltip } from 'invin-uix/ui/tooltip';
import { useTheme } from '../useTheme.jsx';
import { AppSwitcher } from '../components/AppSwitcher.jsx';
import { useLibConfig } from '../LibConfigContext.jsx';
import { hasUnseenWhatsNew, subscribeWhatsNewSeen } from '../lib/whatsNewSeen.js';

// Import logos
import logoFullDarkMode from '../assets/main-logo-invinsense-for-darkMode.svg';
import logoFullLightMode from '../assets/main-logo-invinsense-for-lightMode.svg';
import logoSmall from '../assets/small-logo-invinsense.svg';

// ─── Lazy-loaded demo pages ─────────────────────────────────────────────────

// Getting Started
const GettingStartedDemo = lazy(() => import('./demos/GettingStartedDemo.jsx'));
const WhatsNewDemo = lazy(() => import('./demos/WhatsNewDemo.jsx'));
const UIGuideV2 = lazy(() => import('./demos/UIGuideV2.jsx'));
const ShowcaseDemo = lazy(() => import('./demos/ShowcaseDemo.jsx'));

// Tier 1: Display
const ButtonDemo = lazy(() => import('./demos/ButtonDemo.jsx'));
const BadgeDemo = lazy(() => import('./demos/BadgeDemo.jsx'));
const SeparatorDemo = lazy(() => import('./demos/SeparatorDemo.jsx'));
const SkeletonDemo = lazy(() => import('./demos/SkeletonDemo.jsx'));
const AlertDemo = lazy(() => import('./demos/AlertDemo.jsx'));
const AvatarDemo = lazy(() => import('./demos/AvatarDemo.jsx'));
const CardDemo = lazy(() => import('./demos/CardDemo.jsx'));
const LabelDemo = lazy(() => import('./demos/LabelDemo.jsx'));
const SpinnerDemo = lazy(() => import('./demos/SpinnerDemo.jsx'));
const IconsDemo = lazy(() => import('./demos/IconsDemo.jsx'));
const TypographyDemo = lazy(() => import('./demos/TypographyDemo.jsx'));

// Tier 2: Form / Interactive
const InputDemo = lazy(() => import('./demos/InputDemo.jsx'));
const TextareaDemo = lazy(() => import('./demos/TextareaDemo.jsx'));
const SelectDemo = lazy(() => import('./demos/SelectDemo.jsx'));
const CheckboxDemo = lazy(() => import('./demos/CheckboxDemo.jsx'));
const RadioGroupDemo = lazy(() => import('./demos/RadioGroupDemo.jsx'));
const SwitchDemo = lazy(() => import('./demos/SwitchDemo.jsx'));
const SliderDemo = lazy(() => import('./demos/SliderDemo.jsx'));
const ToggleDemo = lazy(() => import('./demos/ToggleDemo.jsx'));
const ProgressDemo = lazy(() => import('./demos/ProgressDemo.jsx'));
const TabsDemo = lazy(() => import('./demos/TabsDemo.jsx'));

// Tier 3: Overlay / Floating
const DialogDemo = lazy(() => import('./demos/DialogDemo.jsx'));
const DrawerDemo = lazy(() => import('./demos/DrawerDemo.jsx'));
const TooltipDemo = lazy(() => import('./demos/TooltipDemo.jsx'));
const PopoverDemo = lazy(() => import('./demos/PopoverDemo.jsx'));
const DropdownDemo = lazy(() => import('./demos/DropdownDemo.jsx'));
const ContextMenuDemo = lazy(() => import('./demos/ContextMenuDemo.jsx'));
const HoverCardDemo = lazy(() => import('./demos/HoverCardDemo.jsx'));
const ToastDemo = lazy(() => import('./demos/ToastDemo.jsx'));

// Tier 4: Complex / Composite
const TableDemo = lazy(() => import('./demos/TableDemo.jsx'));
const AccordionDemo = lazy(() => import('./demos/AccordionDemo.jsx'));
const MenuDemo = lazy(() => import('./demos/MenuDemo.jsx'));
const BreadcrumbDemo = lazy(() => import('./demos/BreadcrumbDemo.jsx'));
const PaginationDemo = lazy(() => import('./demos/PaginationDemo.jsx'));
const CalendarDemo = lazy(() => import('./demos/CalendarDemo.jsx'));
const DatePickerDemo = lazy(() => import('./demos/DatePickerDemo.jsx'));
const ChartDemo = lazy(() => import('./demos/ChartDemo.jsx'));
const LineChartDemo = lazy(() => import('./demos/charts/LineChartDemo.jsx'));
const AreaChartDemo = lazy(() => import('./demos/charts/AreaChartDemo.jsx'));
const BarChartDemo = lazy(() => import('./demos/charts/BarChartDemo.jsx'));
const PieChartDemo = lazy(() => import('./demos/charts/PieChartDemo.jsx'));
const RadarChartDemo = lazy(() => import('./demos/charts/RadarChartDemo.jsx'));
const GaugeChartDemo = lazy(() => import('./demos/charts/GaugeChartDemo.jsx'));
const SparklineDemo = lazy(() => import('./demos/charts/SparklineDemo.jsx'));

// Tier 5: Layout / Utility
const AspectRatioDemo = lazy(() => import('./demos/AspectRatioDemo.jsx'));
const TopbarDemo = lazy(() => import('./demos/TopbarDemo.jsx'));
const TourDemo = lazy(() => import('./demos/TourDemo.jsx'));
const FlowBuilderDemo = lazy(() => import('./demos/FlowBuilderDemo.jsx'));

// Tier 6: New components
const StepperDemo = lazy(() => import('./demos/StepperDemo.jsx'));
const TimelineDemo = lazy(() => import('./demos/TimelineDemo.jsx'));
const CollapsibleDemo = lazy(() => import('./demos/CollapsibleDemo.jsx'));
const AlertDialogDemo = lazy(() => import('./demos/AlertDialogDemo.jsx'));
const ScrollAreaDemo = lazy(() => import('./demos/ScrollAreaDemo.jsx'));
const SidebarDemo = lazy(() => import('./demos/SidebarDemo.jsx'));
const KpiCardDemo = lazy(() => import('./demos/KpiCardDemo.jsx'));
const DataTableDemo = lazy(() => import('./demos/DataTableDemo.jsx'));
// DataTable sub-pages
const DataTableSortingDemo    = lazy(() => import('./demos/DataTableSortingDemo.jsx'));
const DataTableSearchDemo     = lazy(() => import('./demos/DataTableSearchDemo.jsx'));
const DataTablePaginationDemo = lazy(() => import('./demos/DataTablePaginationDemo.jsx'));
const DataTableSelectionDemo  = lazy(() => import('./demos/DataTableSelectionDemo.jsx'));
const DataTableColumnsDemo    = lazy(() => import('./demos/DataTableColumnsDemo.jsx'));
const DataTableRowsDemo       = lazy(() => import('./demos/DataTableRowsDemo.jsx'));
const DataTableEditingDemo    = lazy(() => import('./demos/DataTableEditingDemo.jsx'));
const DataTableExportDemo     = lazy(() => import('./demos/DataTableExportDemo.jsx'));
const DataTableAdvancedDemo   = lazy(() => import('./demos/DataTableAdvancedDemo.jsx'));
const FileUploadDemo = lazy(() => import('./demos/FileUploadDemo.jsx'));
const ResizableDemo = lazy(() => import('./demos/ResizableDemo.jsx'));
const DragDropDemo = lazy(() => import('./demos/DragDropDemo.jsx'));
const ComboboxDemo = lazy(() => import('./demos/ComboboxDemo.jsx'));
const CommandDemo = lazy(() => import('./demos/CommandDemo.jsx'));
const CentralizedSearchDemo = lazy(() => import('./demos/CentralizedSearchDemo.jsx'));
const TreeViewDemo = lazy(() => import('./demos/TreeViewDemo.jsx'));

// Tier 7: Latest additions (v1.1.0)
const ErrorBoundaryDemo = lazy(() => import('./demos/ErrorBoundaryDemo.jsx'));
const NumberInputDemo = lazy(() => import('./demos/NumberInputDemo.jsx'));
const FormDemo = lazy(() => import('./demos/FormDemo.jsx'));

// Tier 8: New input components (v1.2.0)
const SearchInputDemo = lazy(() => import('./demos/SearchInputDemo.jsx'));
const TagInputDemo = lazy(() => import('./demos/TagInputDemo.jsx'));

// Tier 9: Animation components (v1.5.0)
const TextAnimateDemo = lazy(() => import('./demos/TextAnimateDemo.jsx'));
const TypingAnimationDemo = lazy(() => import('./demos/TypingAnimationDemo.jsx'));
const NumberTickerDemo = lazy(() => import('./demos/NumberTickerDemo.jsx'));
const WordRotateDemo = lazy(() => import('./demos/WordRotateDemo.jsx'));
const ShinyTextDemo = lazy(() => import('./demos/ShinyTextDemo.jsx'));
const GradientTextDemo = lazy(() => import('./demos/GradientTextDemo.jsx'));
const HyperTextDemo = lazy(() => import('./demos/HyperTextDemo.jsx'));
const AuroraTextDemo = lazy(() => import('./demos/AuroraTextDemo.jsx'));

// Tier 10: Utility components
const CopyButtonDemo = lazy(() => import('./demos/CopyButtonDemo.jsx'));
const StatusPageDemo = lazy(() => import('./demos/StatusPageDemo.jsx'));
const JSONViewerDemo = lazy(() => import('./demos/JSONViewerDemo.jsx'));
const SpinningTextDemo = lazy(() => import('./demos/SpinningTextDemo.jsx'));
const HighlighterDemo = lazy(() => import('./demos/HighlighterDemo.jsx'));
const Text3DFlipDemo = lazy(() => import('./demos/Text3DFlipDemo.jsx'));
const AnimatedThemeTogglerDemo = lazy(() => import('./demos/AnimatedThemeTogglerDemo.jsx'));
const NotificationPanelDemo = lazy(() => import('./demos/NotificationPanelDemo.jsx'));
const AdvancedFilterDemo = lazy(() => import('./demos/AdvancedFilterDemo.jsx'));
const FilterEcosystemDemo = lazy(() => import('./demos/FilterEcosystemDemo.jsx'));
const DateTimePickerDemo = lazy(() => import('./demos/DateTimePickerDemo.jsx'));
const InputOtpDemo = lazy(() => import('./demos/InputOtpDemo.jsx'));
const ConfirmDialogDemo = lazy(() => import('./demos/ConfirmDialogDemo.jsx'));
const EmptyStateDemo = lazy(() => import('./demos/EmptyStateDemo.jsx'));
const KeyValueDemo = lazy(() => import('./demos/KeyValueDemo.jsx'));
const CodeBlockDemo = lazy(() => import('./demos/CodeBlockDemo.jsx'));
const LogViewerDemo = lazy(() => import('./demos/LogViewerDemo.jsx'));
const SecretInputDemo = lazy(() => import('./demos/SecretInputDemo.jsx'));
const KbdDemo = lazy(() => import('./demos/KbdDemo.jsx'));
const SegmentedControlDemo = lazy(() => import('./demos/SegmentedControlDemo.jsx'));
const MultiSelectDemo = lazy(() => import('./demos/MultiSelectDemo.jsx'));
const SchedulePickerDemo = lazy(() => import('./demos/SchedulePickerDemo.jsx'));
const WizardDemo = lazy(() => import('./demos/WizardDemo.jsx'));
const ChecklistDemo = lazy(() => import('./demos/ChecklistDemo.jsx'));
const CountdownDemo = lazy(() => import('./demos/CountdownDemo.jsx'));
const UptimeBarDemo = lazy(() => import('./demos/UptimeBarDemo.jsx'));
const TimestampDemo = lazy(() => import('./demos/TimestampDemo.jsx'));
const DurationInputDemo = lazy(() => import('./demos/DurationInputDemo.jsx'));
const ExpandableTextDemo = lazy(() => import('./demos/ExpandableTextDemo.jsx'));
const SaveBarDemo = lazy(() => import('./demos/SaveBarDemo.jsx'));
const InlineEditDemo = lazy(() => import('./demos/InlineEditDemo.jsx'));
const IpInputDemo = lazy(() => import('./demos/IpInputDemo.jsx'));

// Tier 11: Latest additions (v1.5.0 — SplitButton, MentionInput, TransferList)
const SplitButtonDemo = lazy(() => import('./demos/SplitButtonDemo.jsx'));
const MentionInputDemo = lazy(() => import('./demos/MentionInputDemo.jsx'));
const TransferListDemo = lazy(() => import('./demos/TransferListDemo.jsx'));

// Tier 12: GSOS audit additions (non-chart)
const FlipCardDemo = lazy(() => import('./demos/FlipCardDemo.jsx'));
const CommentThreadDemo = lazy(() => import('./demos/CommentThreadDemo.jsx'));
const StatListDemo = lazy(() => import('./demos/StatListDemo.jsx'));
const FloatingActionButtonDemo = lazy(() => import('./demos/FloatingActionButtonDemo.jsx'));

// Tier 13: Assentra audit additions (non-chart)
const HealthStripDemo = lazy(() => import('./demos/HealthStripDemo.jsx'));
const ProgressBarListDemo = lazy(() => import('./demos/ProgressBarListDemo.jsx'));
const StatusFilterBarDemo = lazy(() => import('./demos/StatusFilterBarDemo.jsx'));
const VisibilityPanelDemo = lazy(() => import('./demos/VisibilityPanelDemo.jsx'));
const QueryBarDemo = lazy(() => import('./demos/QueryBarDemo.jsx'));
const BreakdownPanelDemo = lazy(() => import('./demos/BreakdownPanelDemo.jsx'));
const RepeatableFieldDemo = lazy(() => import('./demos/RepeatableFieldDemo.jsx'));

// Tier 14: Reusable library additions (generic non-chart)
const PermissionMatrixDemo = lazy(() => import('./demos/PermissionMatrixDemo.jsx'));
const ChatPanelDemo = lazy(() => import('./demos/ChatPanelDemo.jsx'));
const SettingsListDemo = lazy(() => import('./demos/SettingsListDemo.jsx'));
const PreviewCardDemo = lazy(() => import('./demos/PreviewCardDemo.jsx'));
const ScoreBreakdownDemo = lazy(() => import('./demos/ScoreBreakdownDemo.jsx'));
const VariablePaletteDemo = lazy(() => import('./demos/VariablePaletteDemo.jsx'));

// Tier 15: UEMP audit additions (generic non-chart)
const ActionTileDemo = lazy(() => import('./demos/ActionTileDemo.jsx'));
const BadgeGroupDemo = lazy(() => import('./demos/BadgeGroupDemo.jsx'));
const HopChainDemo = lazy(() => import('./demos/HopChainDemo.jsx'));
const SavedViewsDemo = lazy(() => import('./demos/SavedViewsDemo.jsx'));
const GroupedNavRailDemo = lazy(() => import('./demos/GroupedNavRailDemo.jsx'));

// Tier 16: Dashboard/navigation primitives (generic non-chart)
const SectionMinimapDemo = lazy(() => import('./demos/SectionMinimapDemo.jsx'));
const BackToTopDemo = lazy(() => import('./demos/BackToTopDemo.jsx'));
const StatStripDemo = lazy(() => import('./demos/StatStripDemo.jsx'));
const ChartDataToggleDemo = lazy(() => import('./demos/ChartDataToggleDemo.jsx'));
const LiveRefreshControlDemo = lazy(() => import('./demos/LiveRefreshControlDemo.jsx'));
const CollapsibleSectionDemo = lazy(() => import('./demos/CollapsibleSectionDemo.jsx'));

// ─── Component Registry ─────────────────────────────────────────────────────

// Helper to create icon element
const icon = (Icon) => <Icon weight="bold" style={{ width: 16, height: 16 }} />;

const categories = [
  {
    key: 'foundations',
    label: 'Foundations',
    type: 'group',
    icon: icon(BookOpen),
    children: [
      { key: 'getting-started', label: 'Getting Started', component: GettingStartedDemo, icon: icon(CaretCircleRight) },
      { key: 'whats-new', label: "What's New", component: WhatsNewDemo, badge: 'New', icon: icon(Sparkle) },
      { key: 'showcase', label: 'Showcase', component: ShowcaseDemo, badge: 'New', icon: icon(Palette) },
      { key: 'ui-guide', label: 'UI Guide', component: UIGuideV2, icon: icon(PaintBrush) },
      { key: 'typography', label: 'Typography', component: TypographyDemo, icon: icon(TextT) },
      { key: 'icons', label: 'Icons', component: IconsDemo, icon: icon(SquaresFour) },
    ],
  },
  {
    key: 'display',
    label: 'Display',
    type: 'group',
    icon: icon(Cards),
    children: [
      { key: 'button', label: 'Button', component: ButtonDemo, icon: icon(CursorClick) },
      { key: 'split-button', label: 'Split Button', component: SplitButtonDemo, badge: 'New', icon: icon(CursorClick) },
      { key: 'floating-action-button', label: 'Floating Action Button', component: FloatingActionButtonDemo, badge: 'New', icon: icon(Sparkle) },
      { key: 'copy-button', label: 'Copy Button', component: CopyButtonDemo, badge: 'New', icon: icon(Copy) },
      { key: 'badge', label: 'Badge', component: BadgeDemo, icon: icon(Tag) },
      { key: 'avatar', label: 'Avatar', component: AvatarDemo, icon: icon(UserCircle) },
      { key: 'card', label: 'Card', component: CardDemo, icon: icon(Cards) },
      { key: 'flip-card', label: 'Flip Card', component: FlipCardDemo, badge: 'New', icon: icon(Cards) },
      { key: 'action-tile', label: 'Action Tile', component: ActionTileDemo, badge: 'New', icon: icon(SquaresFour) },
      { key: 'badge-group', label: 'Badge Group', component: BadgeGroupDemo, badge: 'New', icon: icon(Tag) },
      { key: 'kpi-card', label: 'KPI Card', component: KpiCardDemo, icon: icon(Cards) },
      { key: 'stat-list', label: 'Stat List', component: StatListDemo, badge: 'New', icon: icon(Rows) },
      { key: 'stat-strip', label: 'Stat Strip', component: StatStripDemo, badge: 'New', icon: icon(ChartBar) },
      { key: 'health-strip', label: 'Health Strip', component: HealthStripDemo, badge: 'New', icon: icon(GridFour) },
      { key: 'progress-bar-list', label: 'Progress Bar List', component: ProgressBarListDemo, badge: 'New', icon: icon(ChartBar) },
      { key: 'breakdown-panel', label: 'Breakdown Panel', component: BreakdownPanelDemo, badge: 'New', icon: icon(SquaresFour) },
      { key: 'preview-card', label: 'Preview Card', component: PreviewCardDemo, badge: 'New', icon: icon(Cards) },
      { key: 'score-breakdown', label: 'Score Breakdown', component: ScoreBreakdownDemo, badge: 'New', icon: icon(ListChecks) },
      { key: 'label', label: 'Label', component: LabelDemo, icon: icon(TextAa) },
      { key: 'kbd', label: 'Kbd', component: KbdDemo, badge: 'New', icon: icon(Keyboard) },
      { key: 'timestamp', label: 'Timestamp', component: TimestampDemo, badge: 'New', icon: icon(Clock) },
      { key: 'expandable-text', label: 'Expandable Text', component: ExpandableTextDemo, badge: 'New', icon: icon(TextT) },
      { key: 'uptime-bar', label: 'Uptime Bar', component: UptimeBarDemo, badge: 'New', icon: icon(ChartBar) },
      { key: 'separator', label: 'Separator', component: SeparatorDemo, icon: icon(Equals) },
      { key: 'alert', label: 'Alert', component: AlertDemo, icon: icon(Warning) },
      { key: 'skeleton', label: 'Skeleton', component: SkeletonDemo, icon: icon(GridFour) },
      { key: 'spinner', label: 'Spinner', component: SpinnerDemo, icon: icon(CircleNotch) },
    ],
  },
  {
    key: 'form',
    label: 'Form & Input',
    type: 'group',
    icon: icon(Textbox),
    children: [
      { key: 'form', label: 'Form', component: FormDemo, icon: icon(ListChecks) },
      { key: 'input', label: 'Input', component: InputDemo, icon: icon(Textbox) },
      { key: 'number-input', label: 'Number Input', component: NumberInputDemo, icon: icon(Textbox) },
      { key: 'duration-input', label: 'Duration Input', component: DurationInputDemo, badge: 'New', icon: icon(Timer) },
      { key: 'ip-input', label: 'IP Input', component: IpInputDemo, badge: 'New', icon: icon(Globe) },
      { key: 'inline-edit', label: 'Inline Edit', component: InlineEditDemo, badge: 'New', icon: icon(PencilSimple) },
      { key: 'search-input', label: 'Search Input', component: SearchInputDemo, badge: 'New', icon: icon(Textbox) },
      { key: 'secret-input', label: 'Secret Input', component: SecretInputDemo, badge: 'New', icon: icon(Key) },
      { key: 'input-otp', label: 'Input OTP', component: InputOtpDemo, badge: 'New', icon: icon(Textbox) },
      { key: 'textarea', label: 'Textarea', component: TextareaDemo, icon: icon(Textbox) },
      { key: 'mention-input', label: 'Mention Input', component: MentionInputDemo, badge: 'New', icon: icon(At) },
      { key: 'select', label: 'Select', component: SelectDemo, icon: icon(ListChecks) },
      { key: 'combobox', label: 'Combobox', component: ComboboxDemo, icon: icon(ListChecks) },
      { key: 'multi-select', label: 'Multi Select', component: MultiSelectDemo, badge: 'New', icon: icon(ListChecks) },
      { key: 'transfer-list', label: 'Transfer List', component: TransferListDemo, badge: 'New', icon: icon(ArrowsLeftRight) },
      { key: 'permission-matrix', label: 'Permission Matrix', component: PermissionMatrixDemo, badge: 'New', icon: icon(GridFour) },
      { key: 'variable-palette', label: 'Variable Palette', component: VariablePaletteDemo, badge: 'New', icon: icon(BracketsCurly) },
      { key: 'checkbox', label: 'Checkbox', component: CheckboxDemo, icon: icon(ListChecks) },
      { key: 'radio-group', label: 'Radio Group', component: RadioGroupDemo, icon: icon(ListChecks) },
      { key: 'switch', label: 'Switch', component: SwitchDemo, icon: icon(ListChecks) },
      { key: 'slider', label: 'Slider', component: SliderDemo, icon: icon(ListChecks) },
      { key: 'toggle', label: 'Toggle', component: ToggleDemo, icon: icon(ListChecks) },
      { key: 'segmented-control', label: 'Segmented Control', component: SegmentedControlDemo, badge: 'New', icon: icon(SlidersHorizontal) },
      { key: 'tag-input', label: 'Tag Input', component: TagInputDemo, badge: 'New', icon: icon(Tag) },
      { key: 'repeatable-field', label: 'Repeatable Field', component: RepeatableFieldDemo, badge: 'New', icon: icon(List) },
      { key: 'save-bar', label: 'Save Bar', component: SaveBarDemo, badge: 'New', icon: icon(WarningCircle) },
    ],
  },
  {
    key: 'navigation',
    label: 'Navigation',
    type: 'group',
    icon: icon(NavigationArrow),
    children: [
      { key: 'tabs', label: 'Tabs', component: TabsDemo, icon: icon(NavigationArrow) },
      { key: 'breadcrumb', label: 'Breadcrumb', component: BreadcrumbDemo, icon: icon(NavigationArrow) },
      { key: 'pagination', label: 'Pagination', component: PaginationDemo, icon: icon(NavigationArrow) },
      { key: 'menu', label: 'Menu', component: MenuDemo, icon: icon(NavigationArrow) },
      { key: 'command', label: 'Command Palette', component: CommandDemo, icon: icon(NavigationArrow) },
      { key: 'centralized-search', label: 'Centralized Search', component: CentralizedSearchDemo, badge: 'New', icon: icon(NavigationArrow) },
      { key: 'hop-chain', label: 'Hop Chain', component: HopChainDemo, badge: 'New', icon: icon(NavigationArrow) },
    ],
  },
  {
    key: 'feedback',
    label: 'Feedback',
    type: 'group',
    icon: icon(Bell),
    children: [
      { key: 'progress', label: 'Progress', component: ProgressDemo, icon: icon(CircleNotch) },
      { key: 'toast', label: 'Toast', component: ToastDemo, icon: icon(Bell) },
      { key: 'tooltip', label: 'Tooltip', component: TooltipDemo, icon: icon(Bell) },
      { key: 'error-boundary', label: 'Error Boundary', component: ErrorBoundaryDemo, icon: icon(Warning) },
      { key: 'status-page', label: 'Status Page', component: StatusPageDemo, badge: 'New', icon: icon(Warning) },
      { key: 'empty-state', label: 'Empty State', component: EmptyStateDemo, badge: 'New', icon: icon(GridFour) },
    ],
  },
  {
    key: 'overlay',
    label: 'Overlay & Floating',
    type: 'group',
    icon: icon(Stack),
    children: [
      { key: 'dialog', label: 'Dialog', component: DialogDemo, icon: icon(Stack) },
      { key: 'alert-dialog', label: 'Alert Dialog', component: AlertDialogDemo, icon: icon(Warning) },
      { key: 'confirm-dialog', label: 'Confirm Dialog', component: ConfirmDialogDemo, badge: 'New', icon: icon(Warning) },
      { key: 'drawer', label: 'Drawer', component: DrawerDemo, icon: icon(Stack) },
      { key: 'popover', label: 'Popover', component: PopoverDemo, icon: icon(Stack) },
      { key: 'dropdown', label: 'Dropdown Menu', component: DropdownDemo, icon: icon(Stack) },
      { key: 'context-menu', label: 'Context Menu', component: ContextMenuDemo, icon: icon(Stack) },
      { key: 'hover-card', label: 'Hover Card', component: HoverCardDemo, icon: icon(Stack) },
    ],
  },
  {
    key: 'data',
    label: 'Data & Disclosure',
    type: 'group',
    icon: icon(GridFour),
    children: [
      { key: 'table', label: 'Table', component: TableDemo, icon: icon(Table) },
      { key: 'data-table', label: 'Data Table', icon: icon(Table), children: [
        { key: 'data-table-overview',    label: 'Overview',           component: DataTableDemo,           icon: icon(Table) },
        { key: 'data-table-sorting',     label: 'Sorting',            component: DataTableSortingDemo,    icon: icon(Table) },
        { key: 'data-table-search',      label: 'Search & Filtering', component: DataTableSearchDemo,     icon: icon(MagnifyingGlass) },
        { key: 'data-table-pagination',  label: 'Pagination',         component: DataTablePaginationDemo, icon: icon(Table) },
        { key: 'data-table-selection',   label: 'Selection',          component: DataTableSelectionDemo,  icon: icon(Table) },
        { key: 'data-table-columns',     label: 'Columns',            component: DataTableColumnsDemo,    icon: icon(Table) },
        { key: 'data-table-rows',        label: 'Rows',               component: DataTableRowsDemo,       icon: icon(Table) },
        { key: 'data-table-editing',     label: 'Editing',            component: DataTableEditingDemo,    icon: icon(Table) },
        { key: 'data-table-export',      label: 'Export',             component: DataTableExportDemo,     icon: icon(Table) },
        { key: 'data-table-advanced',    label: 'Advanced',           component: DataTableAdvancedDemo,   icon: icon(Table) },
      ]},
      { key: 'notification-panel', label: 'Notification Panel', component: NotificationPanelDemo, badge: 'New', icon: icon(Bell) },
      { key: 'json-viewer', label: 'JSON Viewer', component: JSONViewerDemo, badge: 'New', icon: icon(BracketsCurly) },
      { key: 'key-value', label: 'Key Value', component: KeyValueDemo, badge: 'New', icon: icon(List) },
      { key: 'code-block', label: 'Code Block & Diff', component: CodeBlockDemo, badge: 'New', icon: icon(Code) },
      { key: 'log-viewer', label: 'Log Viewer', component: LogViewerDemo, badge: 'New', icon: icon(Terminal) },
      { key: 'advanced-filter', label: 'Advanced Filter', component: AdvancedFilterDemo, badge: 'New', icon: icon(MagnifyingGlass) },
      { key: 'filter-ecosystem', label: 'Filter Ecosystem', component: FilterEcosystemDemo, badge: 'New', icon: icon(ListChecks) },
      { key: 'status-filter-bar', label: 'Status Filter Bar', component: StatusFilterBarDemo, badge: 'New', icon: icon(Tag) },
      { key: 'query-bar', label: 'Query Bar', component: QueryBarDemo, badge: 'New', icon: icon(Terminal) },
      { key: 'saved-views', label: 'Saved Views', component: SavedViewsDemo, badge: 'New', icon: icon(BookmarkSimple) },
      { key: 'accordion', label: 'Accordion', component: AccordionDemo, icon: icon(GridFour) },
      { key: 'collapsible', label: 'Collapsible', component: CollapsibleDemo, icon: icon(GridFour) },
      { key: 'tree-view', label: 'Tree View', component: TreeViewDemo, icon: icon(GridFour) },
      { key: 'calendar', label: 'Calendar', component: CalendarDemo, icon: icon(GridFour) },
      { key: 'date-picker', label: 'Date Picker', component: DatePickerDemo, icon: icon(GridFour) },
      { key: 'date-time-picker', label: 'Date Time Picker', component: DateTimePickerDemo, badge: 'New', icon: icon(Clock) },
      { key: 'schedule-picker', label: 'Schedule Picker', component: SchedulePickerDemo, badge: 'New', icon: icon(CalendarCheck) },
      { key: 'stepper', label: 'Stepper', component: StepperDemo, icon: icon(GridFour) },
      { key: 'wizard', label: 'Wizard', component: WizardDemo, badge: 'New', icon: icon(GitBranch) },
      { key: 'checklist', label: 'Checklist', component: ChecklistDemo, badge: 'New', icon: icon(ListChecks) },
      { key: 'countdown', label: 'Countdown', component: CountdownDemo, badge: 'New', icon: icon(Timer) },
      { key: 'timeline', label: 'Timeline', component: TimelineDemo, icon: icon(GridFour) },
      { key: 'comment-thread', label: 'Comment Thread', component: CommentThreadDemo, badge: 'New', icon: icon(ChatCircle) },
      { key: 'chat-panel', label: 'Chat Panel', component: ChatPanelDemo, badge: 'New', icon: icon(ChatCircle) },
      { key: 'file-upload', label: 'File Upload', component: FileUploadDemo, icon: icon(GridFour) },
      { key: 'chart', label: 'Charts', icon: icon(ChartBar), children: [
        { key: 'chart-overview', label: 'Overview', component: ChartDemo, icon: icon(ChartBar) },
        { key: 'chart-line', label: 'Line Chart', component: LineChartDemo, icon: icon(ChartBar) },
        { key: 'chart-area', label: 'Area Chart', component: AreaChartDemo, icon: icon(ChartBar) },
        { key: 'chart-bar', label: 'Bar Chart', component: BarChartDemo, icon: icon(ChartBar) },
        { key: 'chart-pie', label: 'Pie & Donut', component: PieChartDemo, icon: icon(ChartBar) },
        { key: 'chart-radar', label: 'Radar Chart', component: RadarChartDemo, icon: icon(ChartBar) },
        { key: 'chart-gauge', label: 'Gauge Chart', component: GaugeChartDemo, icon: icon(ChartBar) },
        { key: 'chart-sparkline', label: 'Sparkline', component: SparklineDemo, icon: icon(ChartBar) },
      ]},
      { key: 'chart-data-toggle', label: 'Chart Data Toggle', component: ChartDataToggleDemo, badge: 'New', icon: icon(ArrowsLeftRight) },
      { key: 'live-refresh-control', label: 'Live Refresh Control', component: LiveRefreshControlDemo, badge: 'New', icon: icon(ArrowsClockwise) },
    ],
  },
  {
    key: 'layout',
    label: 'Layout & Utility',
    type: 'group',
    icon: icon(Wrench),
    children: [
      { key: 'topbar', label: 'Topbar', component: TopbarDemo, icon: icon(Wrench) },
      { key: 'sidebar-demo', label: 'Sidebar', component: SidebarDemo, icon: icon(Wrench) },
      { key: 'grouped-nav-rail', label: 'Grouped Nav Rail', component: GroupedNavRailDemo, badge: 'New', icon: icon(Wrench) },
      { key: 'section-minimap', label: 'Section Minimap', component: SectionMinimapDemo, badge: 'New', icon: icon(Rows) },
      { key: 'back-to-top', label: 'Back to Top', component: BackToTopDemo, badge: 'New', icon: icon(ArrowUp) },
      { key: 'collapsible-section', label: 'Collapsible Section', component: CollapsibleSectionDemo, badge: 'New', icon: icon(GridFour) },
      { key: 'scroll-area', label: 'Scroll Area', component: ScrollAreaDemo, icon: icon(Wrench) },
      { key: 'resizable', label: 'Resizable Panels', component: ResizableDemo, icon: icon(Wrench) },
      { key: 'drag-drop', label: 'Drag & Drop', component: DragDropDemo, badge: 'New', icon: icon(Wrench) },
      { key: 'aspect-ratio', label: 'Aspect Ratio', component: AspectRatioDemo, icon: icon(Wrench) },
      { key: 'tour', label: 'Tour', component: TourDemo, icon: icon(Wrench) },
      { key: 'visibility-panel', label: 'Visibility Panel', component: VisibilityPanelDemo, badge: 'New', icon: icon(SlidersHorizontal) },
      { key: 'settings-list', label: 'Settings List', component: SettingsListDemo, badge: 'New', icon: icon(SlidersHorizontal) },
      { key: 'flow-builder', label: 'Flow Builder', component: FlowBuilderDemo, icon: icon(Wrench) },
    ],
  },
  {
    key: 'animation',
    label: 'Animation',
    type: 'group',
    icon: icon(Palette),
    children: [
      { key: 'text-animate', label: 'Text Animate', component: TextAnimateDemo, badge: 'New', icon: icon(TextAa) },
      { key: 'typing-animation', label: 'Typing Animation', component: TypingAnimationDemo, badge: 'New', icon: icon(TextT) },
      { key: 'number-ticker', label: 'Number Ticker', component: NumberTickerDemo, badge: 'New', icon: icon(TextAa) },
      { key: 'word-rotate', label: 'Word Rotate', component: WordRotateDemo, badge: 'New', icon: icon(TextT) },
      { key: 'shiny-text', label: 'Shiny Text', component: ShinyTextDemo, badge: 'New', icon: icon(TextAa) },
      { key: 'gradient-text', label: 'Gradient Text', component: GradientTextDemo, badge: 'New', icon: icon(Palette) },
      { key: 'hyper-text', label: 'Hyper Text', component: HyperTextDemo, badge: 'New', icon: icon(TextT) },
      { key: 'aurora-text', label: 'Aurora Text', component: AuroraTextDemo, badge: 'New', icon: icon(Palette) },
      { key: 'spinning-text', label: 'Spinning Text', component: SpinningTextDemo, badge: 'New', icon: icon(TextAa) },
      { key: 'highlighter', label: 'Highlighter', component: HighlighterDemo, badge: 'New', icon: icon(PaintBrush) },
      { key: 'text-3d-flip', label: 'Text 3D Flip', component: Text3DFlipDemo, badge: 'New', icon: icon(TextAa) },
      { key: 'animated-theme-toggler', label: 'Theme Toggler', component: AnimatedThemeTogglerDemo, badge: 'New', icon: icon(Palette) },
    ],
  },
];

// Flatten for lookup (handles nested children like Charts sub-items)
const allComponents = categories.flatMap(cat =>
  cat.children.flatMap(c => c.children ? c.children : [c])
);

// Build menu items for the Menu component (include icons for collapsed sidebar)
const menuItems = categories.map(cat => ({
  key: cat.key,
  label: cat.label,
  type: 'group',
  icon: cat.icon,
  children: cat.children.map(c =>
    c.children
      ? { key: c.key, label: c.label, icon: c.icon, children: c.children.map(sc => ({ key: sc.key, label: sc.label, icon: sc.icon })) }
      : { key: c.key, label: c.label, icon: c.icon }
  ),
}));

// ─── Fallback ────────────────────────────────────────────────────────────────

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <Spinner size="md" tip="Loading component..." />
    </div>
  );
}

// ─── Layout ──────────────────────────────────────────────────────────────────

export default function DemoLayout() {
  const { dark, toggleDark } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeTagFilter, setActiveTagFilter] = useState(null); // Track selected tag for filtering
  const libConfig = useLibConfig();
  const [hasUnseen, setHasUnseen] = useState(() => hasUnseenWhatsNew(libConfig.version));

  useEffect(() => {
    return subscribeWhatsNewSeen(() => setHasUnseen(hasUnseenWhatsNew(libConfig.version)));
  }, [libConfig.version]);

  // Ref for the hamburger trigger — used to restore focus when the drawer closes via Escape
  const hamburgerRef = useRef(null);

  // Mobile nav state: isMobile = viewport < 1024px (lg breakpoint)
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const handler = (e) => {
      setIsMobile(e.matches);
      if (!e.matches) setMobileOpen(false); // close drawer when going to desktop
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Escape key: dismiss the mobile nav drawer and return focus to the trigger button
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  // Read demo from URL, default to 'getting-started'
  const activePage = searchParams.get('demo') || 'getting-started';
  
  // Update URL when changing page; also closes mobile nav drawer
  const setActivePage = (key) => {
    setSearchParams({ demo: key });
    setMobileOpen(false);
  };

  const activeEntry = allComponents.find(c => c.key === activePage);
  const ActiveComponent = activeEntry?.component || GettingStartedDemo;

  // Define tags for filtering
  const searchTags = useMemo(() => [
    { value: 'foundations', label: 'Foundations', color: 'var(--info)' },
    { value: 'display', label: 'Display', color: 'var(--success)' },
    { value: 'form', label: 'Form & Input', color: 'var(--warning)' },
    { value: 'navigation', label: 'Navigation', color: 'var(--accent)' },
    { value: 'feedback', label: 'Feedback', color: 'var(--error)' },
    { value: 'overlay', label: 'Overlay', color: 'var(--info)' },
    { value: 'data', label: 'Data & Disclosure', color: 'var(--success)' },
    { value: 'layout', label: 'Layout & Utility', color: 'var(--muted-foreground)' },
    { value: 'animation', label: 'Animation', color: 'var(--accent)' },
    { value: 'new', label: 'New', color: 'var(--success)' },
    { value: 'chart', label: 'Charts', color: 'var(--info)' },
  ], []);

  // Build search groups from categories for CentralizedSearch
  const searchGroups = useMemo(() => {
    return categories.map(cat => ({
      id: cat.key,
      heading: cat.label,
      icon: cat.icon,
      priority: categories.indexOf(cat),
      items: cat.children.flatMap(c => {
        // Handle nested children (like Charts sub-items)
        if (c.children) {
          return c.children.map(sc => ({
            id: sc.key,
            title: sc.label,
            description: `${cat.label} › ${c.label}`,
            icon: sc.icon,
            keywords: [cat.label.toLowerCase(), c.label.toLowerCase(), sc.label.toLowerCase()],
            tags: [cat.key, c.key], // category tag + parent key for sub-items
          }));
        }
        // Build tags array: category tag + 'new' if has badge
        const itemTags = [cat.key];
        if (c.badge === 'New') itemTags.push('new');
        
        return [{
          id: c.key,
          title: c.label,
          description: cat.label,
          icon: c.icon,
          keywords: [cat.label.toLowerCase(), c.label.toLowerCase()],
          tags: itemTags,
        }];
      }),
    }));
  }, []);

  // Filter search groups based on active tag filter
  const filteredSearchGroups = useMemo(() => {
    if (!activeTagFilter) return searchGroups;
    
    // Filter each group to only include items with matching tag
    return searchGroups
      .map(group => ({
        ...group,
        items: group.items.filter(item => 
          item.tags?.includes(activeTagFilter)
        ),
      }))
      .filter(group => group.items.length > 0); // Remove empty groups
  }, [searchGroups, activeTagFilter]);

  // Handle search item selection - navigate to component
  const handleSearchSelect = (item) => {
    setActivePage(item.id);
    setSearchOpen(false);
    setActiveTagFilter(null); // Clear filter after selection
  };

  // Handle tag selection - filter components by tag
  const handleTagSelect = (tag) => {
    const tagValue = tag.value || tag.id;
    setActiveTagFilter(tagValue);
    // Keep search open to show filtered results
  };

  // Reset tag filter when search closes
  const handleSearchOpenChange = (open) => {
    setSearchOpen(open);
    if (!open) {
      setActiveTagFilter(null); // Clear filter when closing
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ─── Global Search ─────────────────────────────────── */}
      <CentralizedSearch
        open={searchOpen}
        onOpenChange={handleSearchOpenChange}
        groups={filteredSearchGroups}
        tags={searchTags}
        placeholder={activeTagFilter 
          ? `Showing ${searchTags.find(t => t.value === activeTagFilter)?.label || activeTagFilter} components...`
          : "Search components..."
        }
        emptyMessage={activeTagFilter 
          ? `No components found in "${searchTags.find(t => t.value === activeTagFilter)?.label || activeTagFilter}" category.`
          : "No components found. Try a different search term."
        }
        onSelect={handleSearchSelect}
        onTagSelect={handleTagSelect}
        closeOnTagSelect={false}
        shortcut="ctrl+k"
      />

      {/* ─── Mobile backdrop ──────────────────────────────── */}
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ─── Sidebar ─────────────────────────────────────────── */}
      {(!isMobile || mobileOpen) && (
        <Sidebar
          collapsed={isMobile ? false : collapsed}
          onCollapsedChange={isMobile ? () => setMobileOpen(false) : setCollapsed}
          logo={<img src={dark ? logoFullDarkMode : logoFullLightMode} alt="Invinsense" style={{ height: 26 }} />}
          logoCollapsed={<img src={logoSmall} alt="Invinsense" style={{ height: 28, width: 22 }} />}
          footer={
            !collapsed && !isMobile ? (
              <p className="text-caption text-[var(--muted-foreground-faint)] px-2">
                {libConfig.name} <Badge variant="outline" size="sm">v{libConfig.version}</Badge>
              </p>
            ) : null
          }
        >
          <Menu
            mode="sidebar"
            collapsed={isMobile ? false : collapsed}
            collapsedTooltip
            selectedKeys={[activePage]}
            defaultOpenKeys={
              // collapsed guard removed: collapsed defaults to false so this was always a no-op on first render
              categories.map(c => c.key)
            }
            onClick={({ key }) => setActivePage(key)}
            items={menuItems}
          />
        </Sidebar>
      )}

      {/* ─── Main Content ────────────────────────────────────── */}
      <main
        className="transition-[margin-left] duration-200 ease-out"
        style={{ marginLeft: isMobile ? 0 : (collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)') }}
      >
        <Topbar
          left={
            <div className="flex items-center gap-2">
              {/* Mobile nav trigger — visible below lg breakpoint only */}
              <Tooltip title={mobileOpen ? "Close navigation" : "Open navigation"}>
                <Button
                  ref={hamburgerRef}
                  variant="ghost"
                  size="icon-sm"
                  className="lg:hidden"
                  onClick={() => setMobileOpen(v => !v)}
                  aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
                  aria-expanded={mobileOpen}
                >
                  <List weight="bold" style={{ width: 16, height: 16 }} />
                </Button>
              </Tooltip>
              <h1 className="text-page-title font-semibold text-[var(--foreground)] tracking-[-0.01em]">{activeEntry?.label || 'Component'}</h1>
            </div>
          }
          right={
            <div className="flex items-center gap-2">
              {/* Component Search Trigger */}
              <CentralizedSearchTrigger
                placeholder="Search components..."
                shortcut="ctrl+k"
                onClick={() => setSearchOpen(true)}
                className="hidden sm:flex"
              />
              {/* Mobile search button */}
              <Tooltip title="Search components (Ctrl+K)">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSearchOpen(true)}
                  className="sm:hidden"
                  aria-label="Search components"
                >
                  <MagnifyingGlass weight="bold" style={{ width: 16, height: 16 }} />
                </Button>
              </Tooltip>
              <Tooltip title="What's New & Changelog">
                <Button
                  variant={activePage === 'whats-new' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePage('whats-new')}
                  aria-label="What's New"
                  className="relative"
                >
                  <Sparkle weight="bold" style={{ width: 14, height: 14 }} />
                  <span className="hidden md:inline">What&apos;s New</span>
                  {hasUnseen && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                    />
                  )}
                </Button>
              </Tooltip>
              <AppSwitcher />
              <Tooltip title={dark ? "Switch to light mode" : "Switch to dark mode"}>
                <Button variant="ghost" size="icon-sm" onClick={() => toggleDark(!dark)} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
                  {dark ? <Sun weight="bold" style={{ width: 16, height: 16 }} /> : <Moon weight="bold" style={{ width: 16, height: 16 }} />}
                </Button>
              </Tooltip>
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <House weight="bold" style={{ width: 14, height: 14 }} /> Home
                </Button>
              </Link>
            </div>
          }
        />

        <div className="px-6 py-6">
          <Suspense fallback={<LoadingFallback />}>
            <ActiveComponent />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
