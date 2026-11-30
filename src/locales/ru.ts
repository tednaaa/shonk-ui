import type { ShonkLocale } from './types';

const fieldWords: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'поле', few: 'поля' };

function fieldWord(count: number) {
	return fieldWords[new Intl.PluralRules('ru').select(count)] ?? 'полей';
}

export const ru: ShonkLocale = {
	intlLocale: 'ru-RU',

	breadcrumb: {
		navAriaLabel: 'хлебные крошки',
		ellipsisScreenReaderText: 'Ещё',
	},

	carousel: {
		previousButtonScreenReaderText: 'Предыдущий слайд',
		nextButtonScreenReaderText: 'Следующий слайд',
	},

	codeBlock: {
		copyButtonAriaLabel: 'Копировать',
		copiedText: 'Скопировано',
	},

	combobox: {
		triggerPlaceholder: 'Выбрать…',
		searchPlaceholder: 'Найти…',
		emptyText: 'Не найдено результатов.',
		loadingText: 'Загрузка…',
		clearButtonAriaLabel: 'Очистить выбор',
	},

	command: {
		screenReaderTitle: 'Командная палитра',
		screenReaderDescription: 'Найдите команду для выполнения…',
	},

	confirmDialog: {
		title: 'Подтверждение',
		cancelButtonText: 'Отменить',
	},

	dataTable: {
		emptyText: 'Нет данных',
		pageSizeLabel: 'Строк на странице',
		selectPageRowsLabel: 'Выбрать все строки на странице',
		selectRowLabel: 'Выбрать строку',
		expandAllRowsLabel: 'Раскрыть все строки',
		collapseAllRowsLabel: 'Свернуть все строки',
		expandRowLabel: 'Раскрыть строку',
		columnToggleButtonText: 'Поля',
		columnToggleSearchPlaceholder: 'Найти поле…',
		columnToggleEmptyText: 'Поле не найдено',
		columnToggleShowAllButtonText: 'Показать все',
		columnToggleHideAllButtonText: 'Скрыть все',
		columnToggleVisibleCountText: (visible, total) => `${visible} из ${total}`,
		columnToggleCardsButtonText: 'Поля',
		columnTogglePinnedHeading: 'Закреплённые',
		sortButtonText: 'Сортировка',
		sortDescription: 'Нажмите поле, чтобы отсортировать по нему. Повторное нажатие меняет направление.',
		sortOrderLabel: 'Порядок сортировки',
		sortAddButtonText: 'Добавить сортировку',
		sortFlipLabel: (column, direction, level) => `${level === undefined ? '' : `Уровень ${level}: `}${column}, ${direction}. Сменить направление`,
		sortResetButtonText: 'Сбросить',
		sortApplyButtonText: 'Применить',
		sortRemoveLabel: column => `Убрать сортировку: ${column}`,
		pinColumnLabel: column => `Закрепить колонку: ${column}`,
		sortedAscendingLabel: 'по возрастанию',
		sortedDescendingLabel: 'по убыванию',
		cardShowMoreText: count => `Ещё ${count} ${fieldWord(count)}`,
		cardShowLessText: 'Свернуть',
		exportButtonText: 'Скачать',
		exportFileName: 'таблица',
	},

	datePicker: {
		triggerPlaceholder: 'Выберите дату',
	},

	dialog: {
		closeButtonAriaLabel: 'Закрыть',
	},

	fileUpload: {
		dropzoneTitle: 'Перетащите файлы сюда',
		dropzoneHint: 'или нажмите, чтобы выбрать',
	},

	filteredSearch: {
		placeholder: 'Поиск или фильтр…',
		addFilterPlaceholder: 'Добавить фильтр…',
		selectOperatorPlaceholder: 'Выберите условие…',
		enterValuePlaceholder: 'Введите значение…',
		emptyText: 'Фильтры не найдены.',
		valueHintText: 'Введите значение и нажмите Enter',
		applyButtonText: 'Применить',
		resetButtonText: 'Сбросить',
		selectedOfTotalText: (selected, total) => `Выбрано ${selected} из ${total}`,
		historyButtonAriaLabel: 'Показать историю поиска',
		historyHeaderText: 'Недавние запросы',
		historyEmptyText: 'Недавних запросов пока нет',
		historyItemAriaLabel: search => `Выбрать недавний запрос: ${search}`,
		clearHistoryButtonText: 'Очистить историю',
		backButtonAriaLabel: 'Назад',
		clearButtonAriaLabel: 'Очистить все фильтры',
		removeSearchButtonAriaLabel: 'Убрать поиск',
		removeFilterButtonAriaLabel: filter => `Убрать фильтр «${filter}»`,
		editFilterButtonAriaLabel: filter => `Изменить фильтр «${filter}»`,
		changeOperatorButtonAriaLabel: filter => `Изменить условие фильтра «${filter}»`,
		changeKeyButtonAriaLabel: filter => `Изменить тип фильтра «${filter}»`,
	},

	inputPassword: {
		showPasswordAriaLabel: 'Показать пароль',
		hidePasswordAriaLabel: 'Скрыть пароль',
	},

	messageScroller: {
		viewportAriaLabel: 'Сообщения',
		scrollToEndText: 'Прокрутить в конец',
		scrollToStartText: 'Прокрутить в начало',
	},

	multiCombobox: {
		allText: 'Все',
		selectedCountText: selected => `${selected} выбрано`,
		selectAllText: 'Выбрать все',
		resetButtonText: 'Сбросить',
		allSelectedCountText: total => `Выбраны все · ${total}`,
		selectedOfTotalText: (selected, total) => `Выбрано ${selected} из ${total}`,
	},

	pagination: {
		navAriaLabel: 'Страницы',
		pageButtonAriaLabel: page => `Страница ${page}`,
		firstButtonText: 'Первая',
		previousButtonText: 'Назад',
		nextButtonText: 'Вперёд',
		lastButtonText: 'Последняя',
		ellipsisScreenReaderText: 'Ещё страницы',
	},

	rangeDatePicker: {
		triggerPlaceholder: 'Выберите период',
	},

	select: {
		clearButtonAriaLabel: 'Очистить выбор',
	},

	sheet: {
		closeButtonScreenReaderText: 'Закрыть',
		resizeHandleAriaLabel: 'Изменить ширину',
	},

	sidebar: {
		toggleAriaLabel: 'Переключить боковую панель',
		mobileScreenReaderTitle: 'Боковая панель',
		mobileScreenReaderDescription: 'Отображает мобильную боковую панель.',
	},

	spinner: {
		ariaLabel: 'Загрузка',
	},
};
