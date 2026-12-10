import { getComponentIndex } from '../../services/github-registry-service';
import type { CoverageEntry, VersionContext } from '../types';

interface UiPatternCoverage {
    requirement: string;
    keywords: string[];
    components: string[];
    /** Native tags or third-party tag prefixes that Vlossom replaces. */
    alternatives?: string[];
}

export const UI_PATTERN_COVERAGE: UiPatternCoverage[] = [
    {
        requirement: 'actions and buttons',
        keywords: ['button', 'submit', 'action', 'cta', 'save', 'cancel', 'delete'],
        components: ['VsButton'],
        alternatives: ['button', 'el-button', 'v-btn', 'n-button', 'a-button', 'q-btn'],
    },
    {
        requirement: 'text input',
        keywords: ['input', 'field', 'text', 'email', 'password', 'search field'],
        components: ['VsInput', 'VsSearchInput'],
        alternatives: ['input', 'el-input', 'v-text-field', 'n-input', 'a-input'],
    },
    {
        requirement: 'textarea',
        keywords: ['textarea', 'multiline', 'comment', 'description'],
        components: ['VsTextarea'],
        alternatives: ['textarea', 'v-textarea'],
    },
    {
        requirement: 'select and dropdown',
        keywords: ['select', 'dropdown', 'combobox', 'picker', 'option'],
        components: ['VsSelect'],
        alternatives: ['select', 'el-select', 'v-select', 'n-select', 'a-select'],
    },
    {
        requirement: 'date and time input',
        keywords: ['date', 'time', 'calendar', 'datetime'],
        components: ['VsDatePicker'],
        alternatives: ['el-date-picker', 'v-date-picker', 'n-date-picker', 'a-date-picker'],
    },
    {
        requirement: 'checkbox selection',
        keywords: ['checkbox', 'multi select', 'check'],
        components: ['VsCheckbox', 'VsCheckboxSet'],
        alternatives: ['el-checkbox', 'v-checkbox', 'n-checkbox'],
    },
    {
        requirement: 'radio selection',
        keywords: ['radio', 'single choice'],
        components: ['VsRadio', 'VsRadioSet'],
        alternatives: ['el-radio', 'v-radio', 'n-radio'],
    },
    {
        requirement: 'toggle or switch',
        keywords: ['switch', 'toggle', 'on off', 'enable', 'disable'],
        components: ['VsSwitch', 'VsToggle'],
        alternatives: ['el-switch', 'v-switch', 'n-switch'],
    },
    {
        requirement: 'button-style option selector',
        keywords: ['segmented control', 'button group', 'toggle group', 'option buttons'],
        components: ['VsSelectButton'],
        alternatives: ['el-radio-button', 'v-btn-toggle', 'n-radio-button', 'a-radio-button'],
    },
    {
        requirement: 'form validation',
        keywords: ['form', 'validation', 'validate', 'required'],
        components: ['VsForm'],
        alternatives: ['form'],
    },
    {
        requirement: 'data table',
        keywords: ['table', 'grid data', 'rows', 'columns'],
        components: ['VsTable'],
        alternatives: ['table', 'el-table', 'v-data-table', 'n-data-table', 'a-table'],
    },
    {
        requirement: 'pagination',
        keywords: ['pagination', 'paging', 'pages'],
        components: ['VsPagination'],
        alternatives: ['el-pagination', 'v-pagination', 'n-pagination', 'a-pagination'],
    },
    {
        requirement: 'modal dialog',
        keywords: ['modal', 'dialog', 'popup', 'confirm'],
        components: ['VsModal'],
        alternatives: ['dialog', 'el-dialog', 'v-dialog', 'n-modal', 'a-modal'],
    },
    {
        requirement: 'drawer or side panel',
        keywords: ['drawer', 'sidebar', 'side panel', 'offcanvas'],
        components: ['VsDrawer'],
        alternatives: ['el-drawer', 'v-navigation-drawer', 'n-drawer', 'a-drawer'],
    },
    {
        requirement: 'notification',
        keywords: ['toast', 'notification', 'snackbar', 'alert', 'message'],
        components: ['VsToast', 'VsMessage'],
        alternatives: ['el-alert', 'v-snackbar', 'v-alert', 'n-alert', 'a-alert'],
    },
    {
        requirement: 'tooltip',
        keywords: ['tooltip', 'hint', 'popover'],
        components: ['VsTooltip'],
        alternatives: ['el-tooltip', 'v-tooltip', 'n-tooltip', 'a-tooltip'],
    },
    {
        requirement: 'tabs',
        keywords: ['tabs', 'tabbed', 'sections'],
        components: ['VsTabs'],
        alternatives: ['el-tabs', 'v-tabs', 'n-tabs', 'a-tabs'],
    },
    {
        requirement: 'steps or wizard',
        keywords: ['steps', 'stepper', 'wizard'],
        components: ['VsSteps'],
        alternatives: ['el-steps', 'v-stepper', 'n-steps', 'a-steps'],
    },
    {
        requirement: 'breadcrumb navigation',
        keywords: ['breadcrumb'],
        components: ['VsBreadcrumb'],
        alternatives: ['el-breadcrumb', 'v-breadcrumbs', 'n-breadcrumb', 'a-breadcrumb'],
    },
    {
        requirement: 'accordion or expandable content',
        keywords: ['accordion', 'collapse', 'expand', 'faq'],
        components: ['VsAccordion', 'VsExpandable'],
        alternatives: ['details', 'el-collapse', 'v-expansion-panels', 'n-collapse'],
    },
    {
        requirement: 'progress and loading',
        keywords: ['progress', 'loading', 'spinner', 'skeleton', 'shimmer'],
        components: ['VsProgress', 'VsLoading', 'VsSkeleton'],
        alternatives: ['progress', 'el-progress', 'v-progress-linear', 'n-progress'],
    },
    {
        requirement: 'file upload',
        keywords: ['file', 'upload', 'dropzone', 'drag and drop'],
        components: ['VsFileInput', 'VsFileDrop'],
        alternatives: ['el-upload', 'v-file-input', 'n-upload'],
    },
    {
        requirement: 'tags and avatars',
        keywords: ['chip', 'tag', 'badge', 'avatar'],
        components: ['VsChip', 'VsAvatar'],
        alternatives: ['el-tag', 'v-chip', 'n-tag', 'a-tag', 'el-avatar', 'v-avatar'],
    },
    {
        requirement: 'page layout',
        keywords: ['layout', 'page', 'header', 'footer', 'responsive', 'grid'],
        components: ['VsLayout', 'VsHeader', 'VsFooter', 'VsContainer', 'VsPage', 'VsGrid'],
    },
];

async function existingComponents(names: string[], versionContext: VersionContext): Promise<string[]> {
    const index = new Set((await getComponentIndex(versionContext)).map((entry) => entry.name));
    return names.filter((name) => index.has(name));
}

export async function resolveCoverage(description: string, versionContext: VersionContext): Promise<CoverageEntry[]> {
    const query = description.toLowerCase();
    const matchingPatterns = UI_PATTERN_COVERAGE.filter((pattern) =>
        pattern.keywords.some((keyword) => query.includes(keyword)),
    );
    return Promise.all(
        matchingPatterns.map(async (pattern) => {
            const components = await existingComponents(pattern.components, versionContext);
            return { requirement: pattern.requirement, covered: components.length > 0, components };
        }),
    );
}

export async function findCoverageForAlternative(
    tag: string,
    versionContext: VersionContext,
): Promise<CoverageEntry | undefined> {
    const normalized = tag.toLowerCase();
    const pattern = UI_PATTERN_COVERAGE.find((entry) => entry.alternatives?.includes(normalized));
    if (!pattern) return undefined;
    const components = await existingComponents(pattern.components, versionContext);
    return components.length ? { requirement: pattern.requirement, covered: true, components } : undefined;
}
