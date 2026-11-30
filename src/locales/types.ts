export interface ShonkLocale {
	intlLocale: string;

	breadcrumb: {
		navAriaLabel: string;
		ellipsisScreenReaderText: string;
	};

	carousel: {
		previousButtonScreenReaderText: string;
		nextButtonScreenReaderText: string;
	};

	codeBlock: {
		copyButtonAriaLabel: string;
		copiedText: string;
	};

	combobox: {
		triggerPlaceholder: string;
		searchPlaceholder: string;
		emptyText: string;
		loadingText: string;
		clearButtonAriaLabel: string;
	};

	command: {
		screenReaderTitle: string;
		screenReaderDescription: string;
	};

	confirmDialog: {
		title: string;
		cancelButtonText: string;
	};

	dataTable: {
		emptyText: string;
		pageSizeLabel: string;
		selectPageRowsLabel: string;
		selectRowLabel: string;
		expandAllRowsLabel: string;
		collapseAllRowsLabel: string;
		expandRowLabel: string;
		columnToggleButtonText: string;
		columnToggleSearchPlaceholder: string;
		columnToggleEmptyText: string;
		columnToggleShowAllButtonText: string;
		columnToggleHideAllButtonText: string;
		columnToggleVisibleCountText: (visible: number, total: number) => string;
		columnToggleCardsButtonText: string;
		columnTogglePinnedHeading: string;
		sortButtonText: string;
		sortDescription: string;
		sortOrderLabel: string;
		sortAddButtonText: string;
		sortFlipLabel: (column: string, direction: string, level?: number) => string;
		sortResetButtonText: string;
		sortApplyButtonText: string;
		sortRemoveLabel: (column: string) => string;
		pinColumnLabel: (column: string) => string;
		sortedAscendingLabel: string;
		sortedDescendingLabel: string;
		cardShowMoreText: (count: number) => string;
		cardShowLessText: string;
		exportButtonText: string;
		exportFileName: string;
	};

	datePicker: {
		triggerPlaceholder: string;
	};

	dialog: {
		closeButtonAriaLabel: string;
	};

	fileUpload: {
		dropzoneTitle: string;
		dropzoneHint: string;
	};

	filteredSearch: {
		placeholder: string;
		addFilterPlaceholder: string;
		selectOperatorPlaceholder: string;
		enterValuePlaceholder: string;
		emptyText: string;
		valueHintText: string;
		applyButtonText: string;
		resetButtonText: string;
		selectedOfTotalText: (selected: number, total: number) => string;
		historyButtonAriaLabel: string;
		historyHeaderText: string;
		historyEmptyText: string;
		historyItemAriaLabel: (search: string) => string;
		clearHistoryButtonText: string;
		backButtonAriaLabel: string;
		clearButtonAriaLabel: string;
		removeSearchButtonAriaLabel: string;
		removeFilterButtonAriaLabel: (filter: string) => string;
		editFilterButtonAriaLabel: (filter: string) => string;
		changeOperatorButtonAriaLabel: (filter: string) => string;
		changeKeyButtonAriaLabel: (filter: string) => string;
	};

	inputPassword: {
		showPasswordAriaLabel: string;
		hidePasswordAriaLabel: string;
	};

	messageScroller: {
		viewportAriaLabel: string;
		scrollToEndText: string;
		scrollToStartText: string;
	};

	multiCombobox: {
		allText: string;
		selectedCountText: (selected: number) => string;
		selectAllText: string;
		resetButtonText: string;
		allSelectedCountText: (total: number) => string;
		selectedOfTotalText: (selected: number, total: number) => string;
	};

	pagination: {
		navAriaLabel: string;
		pageButtonAriaLabel: (page: number) => string;
		firstButtonText: string;
		previousButtonText: string;
		nextButtonText: string;
		lastButtonText: string;
		ellipsisScreenReaderText: string;
	};

	rangeDatePicker: {
		triggerPlaceholder: string;
	};

	select: {
		clearButtonAriaLabel: string;
	};

	sheet: {
		closeButtonScreenReaderText: string;
		resizeHandleAriaLabel: string;
	};

	sidebar: {
		toggleAriaLabel: string;
		mobileScreenReaderTitle: string;
		mobileScreenReaderDescription: string;
	};

	spinner: {
		ariaLabel: string;
	};
}

export type PartialShonkLocale = {
	[K in keyof ShonkLocale]?: ShonkLocale[K] extends string ? ShonkLocale[K] : Partial<ShonkLocale[K]>;
};
