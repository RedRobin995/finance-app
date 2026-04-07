import { Ionicons } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  StatusBar as RNStatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import CalendarPicker from './components/CalendarPicker';

const STORAGE_KEY = '@personal_finance_v1';
const DEFAULT_PALETTE_ID = 'indigo';

/** Shared neutrals; accents come from the selected palette. */
const base = {
  ink: '#0c1222',
  surface: '#eef1f8',
  card: '#ffffff',
  mint: '#34d399',
  mintSoft: '#d1fae5',
  coral: '#fb7185',
  coralSoft: '#ffe4e6',
  muted: '#64748b',
  text: '#0f172a',
  border: '#e2e8f0',
};

/**
 * @typedef {object} Palette
 * @property {string} id
 * @property {string} label
 * @property {[string, string, string]} gradient
 * @property {string} accent
 * @property {string} accentSoft
 * @property {string} eyebrow
 * @property {string} pillIcon
 * @property {string} pillText
 * @property {string} cardAccent
 * @property {string} pieBg
 * @property {string} pieColor
 */

/** @type {Palette[]} */
const PALETTES = [
  {
    id: 'indigo',
    label: 'Indigo',
    gradient: ['#1e1b4b', '#3730a3', '#4f46e5'],
    accent: '#6366f1',
    accentSoft: '#e0e7ff',
    eyebrow: '#a5b4fc',
    pillIcon: '#c7d2fe',
    pillText: '#e0e7ff',
    cardAccent: '#7c3aed',
    pieBg: '#ddd6fe',
    pieColor: '#5b21b6',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    gradient: ['#0c4a6e', '#0e7490', '#0891b2'],
    accent: '#0891b2',
    accentSoft: '#cffafe',
    eyebrow: '#67e8f9',
    pillIcon: '#a5f3fc',
    pillText: '#ecfeff',
    cardAccent: '#0d9488',
    pieBg: '#ccfbf1',
    pieColor: '#0f766e',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    gradient: ['#7c2d12', '#c2410c', '#ea580c'],
    accent: '#ea580c',
    accentSoft: '#ffedd5',
    eyebrow: '#fdba74',
    pillIcon: '#fed7aa',
    pillText: '#fff7ed',
    cardAccent: '#f97316',
    pieBg: '#ffedd5',
    pieColor: '#c2410c',
  },
  {
    id: 'forest',
    label: 'Forest',
    gradient: ['#14532d', '#166534', '#22c55e'],
    accent: '#16a34a',
    accentSoft: '#dcfce7',
    eyebrow: '#86efac',
    pillIcon: '#bbf7d0',
    pillText: '#f0fdf4',
    cardAccent: '#15803d',
    pieBg: '#dcfce7',
    pieColor: '#166534',
  },
  {
    id: 'berry',
    label: 'Berry',
    gradient: ['#4a044e', '#a21caf', '#d946ef'],
    accent: '#c026d3',
    accentSoft: '#fae8ff',
    eyebrow: '#e879f9',
    pillIcon: '#f5d0fe',
    pillText: '#fdf4ff',
    cardAccent: '#a855f7',
    pieBg: '#ede9fe',
    pieColor: '#6d28d9',
  },
  {
    id: 'slate',
    label: 'Slate',
    gradient: ['#0f172a', '#334155', '#64748b'],
    accent: '#475569',
    accentSoft: '#e2e8f0',
    eyebrow: '#94a3b8',
    pillIcon: '#cbd5e1',
    pillText: '#f1f5f9',
    cardAccent: '#334155',
    pieBg: '#e2e8f0',
    pieColor: '#1e293b',
  },
  {
    id: 'rose',
    label: 'Rose',
    gradient: ['#831843', '#be185d', '#f472b6'],
    accent: '#db2777',
    accentSoft: '#fce7f3',
    eyebrow: '#f9a8d4',
    pillIcon: '#fbcfe8',
    pillText: '#fdf2f8',
    cardAccent: '#be185d',
    pieBg: '#fce7f3',
    pieColor: '#9d174d',
  },
  {
    id: 'aurora',
    label: 'Aurora',
    gradient: ['#134e4a', '#4338ca', '#7c3aed'],
    accent: '#8b5cf6',
    accentSoft: '#ede9fe',
    eyebrow: '#c4b5fd',
    pillIcon: '#ddd6fe',
    pillText: '#f5f3ff',
    cardAccent: '#6366f1',
    pieBg: '#e0e7ff',
    pieColor: '#4f46e5',
  },
  {
    id: 'honey',
    label: 'Honey',
    gradient: ['#713f12', '#b45309', '#eab308'],
    accent: '#ca8a04',
    accentSoft: '#fef9c3',
    eyebrow: '#fde047',
    pillIcon: '#fef08a',
    pillText: '#fefce8',
    cardAccent: '#d97706',
    pieBg: '#fef3c7',
    pieColor: '#b45309',
  },
  {
    id: 'lilac',
    label: 'Lilac',
    gradient: ['#4c1d95', '#7c3aed', '#a78bfa'],
    accent: '#8b5cf6',
    accentSoft: '#ede9fe',
    eyebrow: '#c4b5fd',
    pillIcon: '#ddd6fe',
    pillText: '#f5f3ff',
    cardAccent: '#7c3aed',
    pieBg: '#ede9fe',
    pieColor: '#5b21b6',
  },
  {
    id: 'crimson',
    label: 'Crimson',
    gradient: ['#450a0a', '#991b1b', '#ef4444'],
    accent: '#dc2626',
    accentSoft: '#fee2e2',
    eyebrow: '#fca5a5',
    pillIcon: '#fecaca',
    pillText: '#fef2f2',
    cardAccent: '#b91c1c',
    pieBg: '#fee2e2',
    pieColor: '#991b1b',
  },
  {
    id: 'azure',
    label: 'Azure',
    gradient: ['#1e3a8a', '#2563eb', '#38bdf8'],
    accent: '#3b82f6',
    accentSoft: '#dbeafe',
    eyebrow: '#93c5fd',
    pillIcon: '#bfdbfe',
    pillText: '#eff6ff',
    cardAccent: '#2563eb',
    pieBg: '#dbeafe',
    pieColor: '#1d4ed8',
  },
  {
    id: 'copper',
    label: 'Copper',
    gradient: ['#422006', '#9a3412', '#d97706'],
    accent: '#c2410c',
    accentSoft: '#ffedd5',
    eyebrow: '#fdba74',
    pillIcon: '#fed7aa',
    pillText: '#fffbeb',
    cardAccent: '#ea580c',
    pieBg: '#ffedd5',
    pieColor: '#9a3412',
  },
  {
    id: 'jade',
    label: 'Jade',
    gradient: ['#064e3b', '#0f766e', '#2dd4bf'],
    accent: '#14b8a6',
    accentSoft: '#ccfbf1',
    eyebrow: '#5eead4',
    pillIcon: '#99f6e4',
    pillText: '#f0fdfa',
    cardAccent: '#0d9488',
    pieBg: '#ccfbf1',
    pieColor: '#0f766e',
  },
  {
    id: 'grape',
    label: 'Grape',
    gradient: ['#2e1065', '#5b21b6', '#a855f7'],
    accent: '#9333ea',
    accentSoft: '#f3e8ff',
    eyebrow: '#d8b4fe',
    pillIcon: '#e9d5ff',
    pillText: '#faf5ff',
    cardAccent: '#7e22ce',
    pieBg: '#ede9fe',
    pieColor: '#6b21a8',
  },
  {
    id: 'mocha',
    label: 'Mocha',
    gradient: ['#292524', '#57534e', '#a8a29e'],
    accent: '#78716c',
    accentSoft: '#e7e5e4',
    eyebrow: '#d6d3d1',
    pillIcon: '#e7e5e4',
    pillText: '#fafaf9',
    cardAccent: '#57534e',
    pieBg: '#e7e5e4',
    pieColor: '#44403c',
  },
];

function paletteById(id) {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function monthKeyFromDate(d = new Date()) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

function previousMonthKey() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return monthKeyFromDate(d);
}

function parseAmount(text) {
  if (!text || typeof text !== 'string') return NaN;
  const cleaned = text.replace(/[\s,]/g, '').replace(/^[£$€]+/, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

function monthKeyFromDateText(text) {
  const t = (text || '').trim();
  if (!t) return null;

  const iso = t.match(/^(\d{4})-(\d{2})(?:-\d{2})?/);
  if (iso) return `${iso[1]}-${iso[2]}`;

  const slash = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slash) {
    const a = parseInt(slash[1], 10);
    const b = parseInt(slash[2], 10);
    const y = slash[3];
    if (a > 12) return `${y}-${pad2(b)}`;
    if (b > 12) return `${y}-${pad2(a)}`;
    return `${y}-${pad2(a)}`;
  }

  return null;
}

function formatMoney(n) {
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(2);
}

function formatDateISOFull(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseDateDraftToDate(text) {
  const t = (text || '').trim();
  if (!t) return new Date();
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{1,2})/);
  if (iso) {
    const y = Number(iso[1]);
    const mo = Number(iso[2]) - 1;
    const day = Number(iso[3]);
    const d = new Date(y, mo, day);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const slash = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (slash) {
    const a = parseInt(slash[1], 10);
    const b = parseInt(slash[2], 10);
    const y = Number(slash[3]);
    let day;
    let monthIndex;
    if (a > 12) {
      day = a;
      monthIndex = b - 1;
    } else if (b > 12) {
      day = b;
      monthIndex = a - 1;
    } else {
      day = b;
      monthIndex = a - 1;
    }
    const d = new Date(y, monthIndex, day);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

function headerTopPadding() {
  if (Platform.OS === 'android') return (RNStatusBar.currentHeight || 0) + 12;
  return 52;
}

function buildExpenseRow(drafts, id) {
  const amount = parseAmount(drafts.amount);
  if (!Number.isFinite(amount) || amount < 0) return null;
  const monthKey =
    monthKeyFromDateText(drafts.date) || (drafts.fallbackMonthKey ?? monthKeyFromDate());
  return {
    id,
    amount,
    amountText: drafts.amount.trim(),
    dateText: drafts.date.trim(),
    description: drafts.description.trim(),
    monthKey,
  };
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [incomeByMonth, setIncomeByMonth] = useState({});
  const [expenses, setExpenses] = useState([]);
  const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE_ID);
  const [incomeDraft, setIncomeDraft] = useState('');
  const [expenseAmountDraft, setExpenseAmountDraft] = useState('');
  const [expenseDateDraft, setExpenseDateDraft] = useState('');
  const [expenseDescriptionDraft, setExpenseDescriptionDraft] = useState('');

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editFallbackMonthKey, setEditFallbackMonthKey] = useState('');
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  const [datePickerTarget, setDatePickerTarget] = useState(null);
  const [datePickerValue, setDatePickerValue] = useState(() => new Date());
  const datePickerTargetRef = useRef(null);

  const [webDatePickerVisible, setWebDatePickerVisible] = useState(false);
  const [webDateSelected, setWebDateSelected] = useState(() => new Date());
  const [webCalendarKey, setWebCalendarKey] = useState(0);
  const [webDatePickerTarget, setWebDatePickerTarget] = useState(null);

  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [historyTab, setHistoryTab] = useState('savings');

  const thisMonth = monthKeyFromDate();
  const prevMonth = previousMonthKey();
  const palette = paletteById(paletteId);

  const persist = useCallback(async (income, list, palId) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          incomeByMonth: income,
          expenses: list,
          paletteId: palId ?? DEFAULT_PALETTE_ID,
        })
      );
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setIncomeByMonth(data.incomeByMonth || {});
          setExpenses(Array.isArray(data.expenses) ? data.expenses : []);
          if (data.paletteId && paletteById(data.paletteId).id === data.paletteId) {
            setPaletteId(data.paletteId);
          }
        }
      } catch {
        /* ignore */
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const incomeThisMonthText = incomeByMonth[thisMonth] ?? '';
  const incomeThisMonthNum = parseAmount(incomeThisMonthText);

  const expensesThisMonth = useMemo(
    () => expenses.filter((e) => e.monthKey === thisMonth),
    [expenses, thisMonth]
  );

  const spentThisMonth = useMemo(
    () => expensesThisMonth.reduce((s, e) => s + (Number.isFinite(e.amount) ? e.amount : 0), 0),
    [expensesThisMonth]
  );

  const remaining = Number.isFinite(incomeThisMonthNum)
    ? incomeThisMonthNum - spentThisMonth
    : NaN;

  const incomePrevText = incomeByMonth[prevMonth] ?? '';
  const incomePrevNum = parseAmount(incomePrevText);
  const expensesPrevMonth = useMemo(
    () => expenses.filter((e) => e.monthKey === prevMonth),
    [expenses, prevMonth]
  );
  const spentPrev = useMemo(
    () => expensesPrevMonth.reduce((s, e) => s + (Number.isFinite(e.amount) ? e.amount : 0), 0),
    [expensesPrevMonth]
  );
  const prevSavings = Number.isFinite(incomePrevNum) ? incomePrevNum - spentPrev : NaN;

  const allMonthKeys = useMemo(() => {
    const set = new Set();
    Object.keys(incomeByMonth || {}).forEach((k) => {
      if (/^\d{4}-\d{2}$/.test(k)) set.add(k);
    });
    expenses.forEach((e) => {
      if (e.monthKey && /^\d{4}-\d{2}$/.test(e.monthKey)) set.add(e.monthKey);
    });
    return Array.from(set).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  }, [incomeByMonth, expenses]);

  const monthlyBreakdown = useMemo(() => {
    return allMonthKeys.map((key) => {
      const incomeNum = parseAmount(incomeByMonth[key] ?? '');
      const monthExpenses = expenses.filter((e) => e.monthKey === key);
      const expenseCount = monthExpenses.length;
      const spent = monthExpenses.reduce(
        (s, e) => s + (Number.isFinite(e.amount) ? e.amount : 0),
        0
      );
      const savings = Number.isFinite(incomeNum) ? incomeNum - spent : NaN;
      return { key, incomeNum, spent, savings, expenseCount };
    });
  }, [allMonthKeys, incomeByMonth, expenses]);

  const overallSavings = useMemo(() => {
    let sum = 0;
    let counted = false;
    monthlyBreakdown.forEach((row) => {
      if (Number.isFinite(row.savings)) {
        sum += row.savings;
        counted = true;
      }
    });
    return counted ? sum : NaN;
  }, [monthlyBreakdown]);

  const monthLabel = (key) => {
    const [y, m] = key.split('-');
    const date = new Date(Number(y), Number(m) - 1, 1);
    return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  };

  const saveIncome = () => {
    const next = { ...incomeByMonth, [thisMonth]: incomeDraft.trim() };
    setIncomeByMonth(next);
    persist(next, expenses, paletteId);
  };

  const addExpense = () => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const row = buildExpenseRow(
      {
        amount: expenseAmountDraft,
        date: expenseDateDraft,
        description: expenseDescriptionDraft,
        fallbackMonthKey: thisMonth,
      },
      id
    );
    if (!row) return;

    const next = [row, ...expenses];
    setExpenses(next);
    persist(incomeByMonth, next, paletteId);
    setExpenseAmountDraft('');
    setExpenseDateDraft('');
    setExpenseDescriptionDraft('');
  };

  const removeExpense = (id) => {
    const next = expenses.filter((e) => e.id !== id);
    setExpenses(next);
    persist(incomeByMonth, next, paletteId);
  };

  const openEdit = (e) => {
    setEditId(e.id);
    setEditDescription((e.description || '').trim());
    setEditAmount(e.amountText != null ? e.amountText : formatMoney(e.amount));
    setEditDate((e.dateText || '').trim());
    setEditFallbackMonthKey(e.monthKey || thisMonth);
    setEditModalVisible(true);
  };

  const closeEdit = () => {
    setEditModalVisible(false);
    setEditId(null);
  };

  const saveEdit = () => {
    if (!editId) return;
    const row = buildExpenseRow(
      {
        amount: editAmount,
        date: editDate,
        description: editDescription,
        fallbackMonthKey: editFallbackMonthKey,
      },
      editId
    );
    if (!row) return;

    const next = expenses.map((e) => (e.id === editId ? row : e));
    setExpenses(next);
    persist(incomeByMonth, next, paletteId);
    closeEdit();
  };

  const selectPalette = (id) => {
    setPaletteId(id);
    persist(incomeByMonth, expenses, id);
  };

  const pickTheme = (id) => {
    selectPalette(id);
    setThemeModalVisible(false);
  };

  const onAndroidDateChange = useCallback((event, selectedDate) => {
    const target = datePickerTargetRef.current;
    if (event.type === 'dismissed') {
      datePickerTargetRef.current = null;
      setDatePickerTarget(null);
      return;
    }
    if (event.type === 'set' && selectedDate && target) {
      const iso = formatDateISOFull(selectedDate);
      if (target === 'add') setExpenseDateDraft(iso);
      if (target === 'edit') setEditDate(iso);
    }
    datePickerTargetRef.current = null;
    setDatePickerTarget(null);
  }, []);

  const openDatePickerFor = (target) => {
    const text = target === 'add' ? expenseDateDraft : editDate;
    const initialDate = parseDateDraftToDate(text);

    if (Platform.OS === 'web') {
      setWebDatePickerTarget(target);
      setWebDateSelected(initialDate);
      setWebCalendarKey((k) => k + 1);
      setWebDatePickerVisible(true);
      return;
    }

    if (Platform.OS === 'android') {
      datePickerTargetRef.current = target;
      DateTimePickerAndroid.open({
        mode: 'date',
        display: 'default',
        value: initialDate,
        onChange: onAndroidDateChange,
      });
      return;
    }

    datePickerTargetRef.current = target;
    setDatePickerValue(initialDate);
    setDatePickerTarget(target);
  };

  const dismissWebDatePicker = () => {
    setWebDatePickerVisible(false);
    setWebDatePickerTarget(null);
  };

  const applyWebDatePicker = () => {
    const iso = formatDateISOFull(webDateSelected);
    if (webDatePickerTarget === 'add') setExpenseDateDraft(iso);
    if (webDatePickerTarget === 'edit') setEditDate(iso);
    dismissWebDatePicker();
  };

  const confirmIosDate = () => {
    const iso = formatDateISOFull(datePickerValue);
    if (datePickerTarget === 'add') setExpenseDateDraft(iso);
    if (datePickerTarget === 'edit') setEditDate(iso);
    datePickerTargetRef.current = null;
    setDatePickerTarget(null);
  };

  const dismissDatePicker = () => {
    datePickerTargetRef.current = null;
    setDatePickerTarget(null);
  };

  useEffect(() => {
    setIncomeDraft(incomeThisMonthText);
  }, [incomeThisMonthText]);

  if (!ready) {
    return (
      <View style={[styles.loaderWrap, { backgroundColor: palette.gradient[0] }]}>
        <ActivityIndicator size="large" color={palette.accentSoft} />
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.flex, { backgroundColor: palette.gradient[0] }]}>
        <LinearGradient
          colors={palette.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: headerTopPadding() }]}
        >
          <Text style={[styles.eyebrow, { color: palette.eyebrow }]}>Overview</Text>
          <Text style={styles.heroTitle}>Personal Finance</Text>
          <View style={styles.heroActions}>
            <View style={styles.monthPill}>
              <Ionicons name="calendar-outline" size={16} color={palette.pillIcon} />
              <Text style={[styles.monthPillText, { color: palette.pillText }]}>
                {monthLabel(thisMonth)}
              </Text>
            </View>
            <Pressable
              onPress={() => setThemeModalVisible(true)}
              style={({ pressed }) => [
                styles.themeBtn,
                pressed && { opacity: 0.88 },
              ]}
              accessibilityLabel="Open theme picker"
              accessibilityRole="button"
            >
              <Ionicons name="color-palette-outline" size={17} color={palette.pillIcon} />
              <Text style={[styles.themeBtnText, { color: palette.pillText }]}>Theme</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.sheet}
          contentContainerStyle={styles.sheetContent}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sheetHandle} />

          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={[styles.iconBubble, { backgroundColor: palette.accentSoft }]}>
                <Ionicons name="wallet-outline" size={22} color={palette.accent} />
              </View>
              <View style={styles.cardHeadText}>
                <Text style={styles.cardTitle}>Monthly income</Text>
                <Text style={styles.cardSubtitle}>Save once per month for the current period.</Text>
              </View>
            </View>
            <TextInput
              style={styles.input}
              value={incomeDraft}
              onChangeText={setIncomeDraft}
              placeholder="e.g. 3500 or 3,500.00"
              placeholderTextColor={base.muted}
              keyboardType="decimal-pad"
            />
            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: palette.accent },
                pressed && styles.primaryBtnPressed,
              ]}
              onPress={saveIncome}
              android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            >
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text style={styles.primaryBtnText}>Save income</Text>
            </Pressable>
          </View>

          <View style={[styles.card, styles.cardAccent, { borderLeftColor: palette.cardAccent }]}>
            <View style={styles.cardHead}>
              <View style={[styles.iconBubble, { backgroundColor: palette.pieBg }]}>
                <Ionicons name="pie-chart-outline" size={22} color={palette.pieColor} />
              </View>
              <View style={styles.cardHeadText}>
                <Text style={styles.cardTitle}>Remaining this month</Text>
                <Text style={styles.cardSubtitle}>What you have left after expenses.</Text>
              </View>
            </View>
            <Text style={styles.bigNumber}>
              {Number.isFinite(remaining) ? formatMoney(remaining) : 'Set income above'}
            </Text>
            {!Number.isFinite(incomeThisMonthNum) ? null : (
              <View style={styles.statChips}>
                <View style={styles.chip}>
                  <Text style={styles.chipLabel}>Income</Text>
                  <Text style={styles.chipValue}>{formatMoney(incomeThisMonthNum)}</Text>
                </View>
                <Text style={styles.chipOp}>−</Text>
                <View style={styles.chip}>
                  <Text style={styles.chipLabel}>Spent</Text>
                  <Text style={styles.chipValue}>{formatMoney(spentThisMonth)}</Text>
                </View>
              </View>
            )}
          </View>

          <View style={[styles.card, styles.cardSavings]}>
            <View style={styles.cardHead}>
              <View style={[styles.iconBubble, { backgroundColor: base.mintSoft }]}>
                <Ionicons name="leaf-outline" size={22} color="#047857" />
              </View>
              <View style={styles.cardHeadText}>
                <Text style={styles.cardTitle}>Last month savings</Text>
                <Text style={styles.cardSubtitle}>{monthLabel(prevMonth)}</Text>
              </View>
            </View>
            <Text style={styles.savingsNumber}>
              {Number.isFinite(prevSavings) ? formatMoney(prevSavings) : 'No income saved for that month'}
            </Text>
            {Number.isFinite(prevSavings) ? (
              <View style={styles.statChips}>
                <View style={styles.chip}>
                  <Text style={styles.chipLabel}>Income</Text>
                  <Text style={styles.chipValue}>{formatMoney(incomePrevNum)}</Text>
                </View>
                <Text style={styles.chipOp}>−</Text>
                <View style={styles.chip}>
                  <Text style={styles.chipLabel}>Spent</Text>
                  <Text style={styles.chipValue}>{formatMoney(spentPrev)}</Text>
                </View>
              </View>
            ) : null}

            <View style={styles.savingsDivider} />
            <Text style={styles.overallLabel}>All-time savings</Text>
            <Text style={styles.overallHint}>Months where you saved income, summed since you started.</Text>
            <Text
              style={[
                styles.overallNumber,
                Number.isFinite(overallSavings) &&
                  overallSavings < 0 && { color: '#b91c1c' },
                Number.isFinite(overallSavings) &&
                  overallSavings >= 0 && { color: '#047857' },
                !Number.isFinite(overallSavings) && { color: base.muted, fontSize: 18, fontWeight: '600' },
              ]}
            >
              {Number.isFinite(overallSavings)
                ? formatMoney(overallSavings)
                : 'Save income in at least one month to see a total'}
            </Text>
            <Pressable
              onPress={() => {
                setHistoryTab('savings');
                setHistoryModalVisible(true);
              }}
              style={({ pressed }) => [
                styles.historyLinkBtn,
                { borderColor: palette.accent },
                pressed && { opacity: 0.88 },
              ]}
              accessibilityLabel="Open monthly history"
              accessibilityRole="button"
            >
              <Ionicons name="layers-outline" size={18} color={palette.accent} />
              <Text style={[styles.historyLinkText, { color: palette.accent }]}>
                All months — savings & expenses
              </Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={[styles.iconBubble, { backgroundColor: base.coralSoft }]}>
                <Ionicons name="remove-circle-outline" size={22} color="#e11d48" />
              </View>
              <View style={styles.cardHeadText}>
                <Text style={styles.cardTitle}>Add expense</Text>
                <Text style={styles.cardSubtitle}>
                  Plain text is fine. Dates: YYYY-MM-DD or DD/MM/YYYY — otherwise this month.
                </Text>
              </View>
            </View>

            <Text style={styles.fieldLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={expenseDescriptionDraft}
              onChangeText={setExpenseDescriptionDraft}
              placeholder="e.g. Groceries, rent, coffee…"
              placeholderTextColor={base.muted}
              multiline
            />

            <Text style={styles.fieldLabel}>Amount</Text>
            <TextInput
              style={styles.input}
              value={expenseAmountDraft}
              onChangeText={setExpenseAmountDraft}
              placeholder="e.g. 42.50"
              placeholderTextColor={base.muted}
              keyboardType="decimal-pad"
            />

            <Text style={styles.fieldLabel}>Date</Text>
            <View style={styles.dateFieldRow}>
              <TextInput
                style={[styles.input, styles.dateFieldInput]}
                value={expenseDateDraft}
                onChangeText={setExpenseDateDraft}
                placeholder="e.g. 2026-04-05"
                placeholderTextColor={base.muted}
              />
              <Pressable
                onPress={() => openDatePickerFor('add')}
                style={({ pressed }) => [
                  styles.dateCalBtn,
                  { borderColor: base.border },
                  pressed && { opacity: 0.85 },
                ]}
                accessibilityLabel="Open calendar"
                accessibilityRole="button"
              >
                <Ionicons name="calendar-outline" size={22} color={palette.accent} />
              </Pressable>
              <Pressable
                onPress={() => setExpenseDateDraft(formatDateISOFull(new Date()))}
                style={({ pressed }) => [
                  styles.todayBtn,
                  { backgroundColor: palette.accentSoft },
                  pressed && { opacity: 0.88 },
                ]}
                accessibilityLabel="Set date to today"
                accessibilityRole="button"
              >
                <Text style={[styles.todayBtnText, { color: palette.accent }]}>Today</Text>
              </Pressable>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.primaryBtn,
                { backgroundColor: palette.accent },
                pressed && styles.primaryBtnPressed,
              ]}
              onPress={addExpense}
              android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            >
              <Ionicons name="add-circle-outline" size={22} color="#fff" />
              <Text style={styles.primaryBtnText}>Add expense</Text>
            </Pressable>
          </View>

          <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>This month</Text>
            <View style={[styles.countBadge, { backgroundColor: palette.accent }]}>
              <Text style={styles.countBadgeText}>{expensesThisMonth.length}</Text>
            </View>
          </View>

          {expensesThisMonth.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={40} color={base.border} />
              <Text style={styles.emptyTitle}>No expenses yet</Text>
              <Text style={styles.emptySub}>Add one above — they will show up here.</Text>
            </View>
          ) : (
            expensesThisMonth.map((e) => {
              const desc = (e.description || '').trim();
              return (
                <View key={e.id} style={styles.row}>
                  <View style={[styles.rowIcon, { backgroundColor: palette.accentSoft }]}>
                    <Ionicons name="pricetag-outline" size={18} color={palette.accent} />
                  </View>
                  <View style={styles.rowMain}>
                    <Text style={styles.rowTitle} numberOfLines={2}>
                      {desc || 'Expense'}
                    </Text>
                    <Text style={styles.rowMeta}>
                      {e.amountText || formatMoney(e.amount)}
                      {e.dateText ? ` · ${e.dateText}` : ''}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => openEdit(e)}
                    hitSlop={10}
                    style={({ pressed }) => [styles.rowActionBtn, pressed && { opacity: 0.7 }]}
                    accessibilityLabel="Edit expense"
                  >
                    <Ionicons name="pencil-outline" size={20} color={palette.accent} />
                  </Pressable>
                  <Pressable
                    onPress={() => removeExpense(e.id)}
                    hitSlop={10}
                    style={({ pressed }) => [styles.rowActionBtn, pressed && { opacity: 0.7 }]}
                    accessibilityLabel="Delete expense"
                  >
                    <Ionicons name="trash-outline" size={20} color="#dc2626" />
                  </Pressable>
                </View>
              );
            })
          )}

          <StatusBar style="light" />
        </ScrollView>
      </View>

      <Modal
        visible={editModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeEdit}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalBackdropFill} onPress={closeEdit} accessibilityLabel="Close" />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalAvoid}
            pointerEvents="box-none"
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Edit expense</Text>
              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Description"
                placeholderTextColor={base.muted}
                multiline
              />
              <Text style={styles.fieldLabel}>Amount</Text>
              <TextInput
                style={styles.input}
                value={editAmount}
                onChangeText={setEditAmount}
                placeholder="Amount"
                placeholderTextColor={base.muted}
                keyboardType="decimal-pad"
              />
              <Text style={styles.fieldLabel}>Date</Text>
              <View style={styles.dateFieldRow}>
                <TextInput
                  style={[styles.input, styles.dateFieldInput]}
                  value={editDate}
                  onChangeText={setEditDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={base.muted}
                />
                <Pressable
                  onPress={() => openDatePickerFor('edit')}
                  style={({ pressed }) => [
                    styles.dateCalBtn,
                    { borderColor: base.border },
                    pressed && { opacity: 0.85 },
                  ]}
                  accessibilityLabel="Open calendar"
                  accessibilityRole="button"
                >
                  <Ionicons name="calendar-outline" size={22} color={palette.accent} />
                </Pressable>
                <Pressable
                  onPress={() => setEditDate(formatDateISOFull(new Date()))}
                  style={({ pressed }) => [
                    styles.todayBtn,
                    { backgroundColor: palette.accentSoft },
                    pressed && { opacity: 0.88 },
                  ]}
                  accessibilityLabel="Set date to today"
                  accessibilityRole="button"
                >
                  <Text style={[styles.todayBtnText, { color: palette.accent }]}>Today</Text>
                </Pressable>
              </View>
              <View style={styles.modalActions}>
                <Pressable
                  style={({ pressed }) => [styles.modalBtnGhost, pressed && { opacity: 0.8 }]}
                  onPress={closeEdit}
                >
                  <Text style={styles.modalBtnGhostText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.modalBtnPrimary,
                    { backgroundColor: palette.accent },
                    pressed && { opacity: 0.92 },
                  ]}
                  onPress={saveEdit}
                >
                  <Text style={styles.modalBtnPrimaryText}>Save</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal
        visible={!!datePickerTarget && Platform.OS === 'ios'}
        transparent
        animationType="slide"
        onRequestClose={dismissDatePicker}
      >
        <View style={styles.datePickerModalRoot}>
          <Pressable style={styles.modalBackdropFill} onPress={dismissDatePicker} accessibilityLabel="Close" />
          <View style={styles.dateIosSheetWrap} pointerEvents="box-none">
            <View style={styles.dateIosSheet}>
              <View style={styles.dateIosToolbar}>
                <Pressable onPress={dismissDatePicker} hitSlop={12} style={({ pressed }) => pressed && { opacity: 0.7 }}>
                  <Text style={styles.dateIosToolbarGhost}>Cancel</Text>
                </Pressable>
                <Text style={styles.dateIosToolbarTitle}>Select date</Text>
                <Pressable onPress={confirmIosDate} hitSlop={12} style={({ pressed }) => pressed && { opacity: 0.7 }}>
                  <Text style={[styles.dateIosToolbarDone, { color: palette.accent }]}>Done</Text>
                </Pressable>
              </View>
              <CalendarPicker
                value={datePickerValue}
                onChange={setDatePickerValue}
                accent={palette.accent}
                accentSoft={palette.accentSoft}
                muted={base.muted}
                ink={base.text}
                border={base.border}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={webDatePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={dismissWebDatePicker}
      >
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalBackdropFill} onPress={dismissWebDatePicker} accessibilityLabel="Close" />
          <View style={styles.modalAvoid} pointerEvents="box-none">
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Select date</Text>
              <Text style={styles.themeModalHint}>Tap a day, or use Today, then Apply.</Text>
              <CalendarPicker
                key={webCalendarKey}
                value={webDateSelected}
                onChange={setWebDateSelected}
                accent={palette.accent}
                accentSoft={palette.accentSoft}
                muted={base.muted}
                ink={base.text}
                border={base.border}
              />
              <Pressable
                onPress={() => setWebDateSelected(new Date())}
                style={({ pressed }) => [
                  styles.todayBtn,
                  {
                    backgroundColor: palette.accentSoft,
                    alignSelf: 'flex-start',
                    marginTop: 6,
                    marginBottom: 8,
                  },
                  pressed && { opacity: 0.88 },
                ]}
              >
                <Text style={[styles.todayBtnText, { color: palette.accent }]}>Today</Text>
              </Pressable>
              <View style={styles.modalActions}>
                <Pressable
                  style={({ pressed }) => [styles.modalBtnGhost, pressed && { opacity: 0.8 }]}
                  onPress={dismissWebDatePicker}
                >
                  <Text style={styles.modalBtnGhostText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.modalBtnPrimary,
                    { backgroundColor: palette.accent },
                    pressed && { opacity: 0.92 },
                  ]}
                  onPress={applyWebDatePicker}
                >
                  <Text style={styles.modalBtnPrimaryText}>Apply</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={historyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setHistoryModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdropFill}
            onPress={() => setHistoryModalVisible(false)}
            accessibilityLabel="Close"
          />
          <View style={styles.themeModalAvoid} pointerEvents="box-none">
            <View style={styles.historyModalCard}>
              <Text style={styles.modalTitle}>Monthly history</Text>
              <Text style={styles.themeModalHint}>
                Every month you have data for. Switch views below.
              </Text>
              <View style={styles.historyToggleRow}>
                <Pressable
                  onPress={() => setHistoryTab('savings')}
                  style={({ pressed }) => [
                    styles.historyTogglePill,
                    historyTab === 'savings' && {
                      backgroundColor: palette.accentSoft,
                      borderColor: palette.accent,
                    },
                    historyTab !== 'savings' && { borderColor: base.border },
                    pressed && { opacity: 0.88 },
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: historyTab === 'savings' }}
                >
                  <Ionicons
                    name="trending-up-outline"
                    size={18}
                    color={historyTab === 'savings' ? palette.accent : base.muted}
                  />
                  <Text
                    style={[
                      styles.historyToggleLabel,
                      {
                        color: historyTab === 'savings' ? palette.accent : base.muted,
                        fontWeight: historyTab === 'savings' ? '800' : '600',
                      },
                    ]}
                  >
                    Savings
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setHistoryTab('expenses')}
                  style={({ pressed }) => [
                    styles.historyTogglePill,
                    historyTab === 'expenses' && {
                      backgroundColor: palette.accentSoft,
                      borderColor: palette.accent,
                    },
                    historyTab !== 'expenses' && { borderColor: base.border },
                    pressed && { opacity: 0.88 },
                  ]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: historyTab === 'expenses' }}
                >
                  <Ionicons
                    name="wallet-outline"
                    size={18}
                    color={historyTab === 'expenses' ? palette.accent : base.muted}
                  />
                  <Text
                    style={[
                      styles.historyToggleLabel,
                      {
                        color: historyTab === 'expenses' ? palette.accent : base.muted,
                        fontWeight: historyTab === 'expenses' ? '800' : '600',
                      },
                    ]}
                  >
                    Expenses
                  </Text>
                </Pressable>
              </View>
              <ScrollView
                style={styles.historyModalList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {monthlyBreakdown.length === 0 ? (
                  <Text style={styles.historyEmptyText}>
                    No months yet. Save income or add an expense to build history.
                  </Text>
                ) : historyTab === 'savings' ? (
                  monthlyBreakdown.map((row) => (
                    <View key={row.key} style={styles.historyRow}>
                      <View style={styles.historyRowMain}>
                        <Text style={styles.historyRowMonth}>{monthLabel(row.key)}</Text>
                        {Number.isFinite(row.incomeNum) ? (
                          <Text style={styles.historyRowMeta}>
                            Income {formatMoney(row.incomeNum)} · Spent {formatMoney(row.spent)}
                          </Text>
                        ) : (
                          <Text style={styles.historyRowMeta}>No income saved for this month</Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.historyRowValue,
                          Number.isFinite(row.savings) && row.savings < 0 && { color: '#b91c1c' },
                          Number.isFinite(row.savings) && row.savings >= 0 && { color: '#047857' },
                          !Number.isFinite(row.savings) && { color: base.muted },
                        ]}
                      >
                        {Number.isFinite(row.savings) ? formatMoney(row.savings) : '—'}
                      </Text>
                    </View>
                  ))
                ) : (
                  monthlyBreakdown.map((row) => (
                    <View key={row.key} style={styles.historyRow}>
                      <View style={styles.historyRowMain}>
                        <Text style={styles.historyRowMonth}>{monthLabel(row.key)}</Text>
                        <Text style={styles.historyRowMeta}>
                          {row.expenseCount} expense{row.expenseCount === 1 ? '' : 's'}
                        </Text>
                      </View>
                      <Text style={styles.historyRowValue}>{formatMoney(row.spent)}</Text>
                    </View>
                  ))
                )}
              </ScrollView>
              <Pressable
                style={({ pressed }) => [styles.themeModalClose, pressed && { opacity: 0.8 }]}
                onPress={() => setHistoryModalVisible(false)}
              >
                <Text style={styles.themeModalCloseText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={themeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setThemeModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdropFill}
            onPress={() => setThemeModalVisible(false)}
            accessibilityLabel="Close"
          />
          <View style={styles.themeModalAvoid} pointerEvents="box-none">
            <View style={styles.themeModalCard}>
              <Text style={styles.modalTitle}>Theme</Text>
              <Text style={styles.themeModalHint}>Pick a gradient accent — your choice is saved.</Text>
              <ScrollView
                style={styles.themeModalList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {PALETTES.map((p) => {
                  const selected = p.id === paletteId;
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => pickTheme(p.id)}
                      style={({ pressed }) => [
                        styles.themeOption,
                        selected && styles.themeOptionSelected,
                        selected && { borderColor: palette.accent },
                        pressed && { opacity: 0.92 },
                      ]}
                      accessibilityLabel={`${p.label} theme`}
                      accessibilityState={{ selected }}
                    >
                      <LinearGradient
                        colors={p.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.themeOptionSwatch}
                      />
                      <Text style={styles.themeOptionLabel}>{p.label}</Text>
                      {selected ? (
                        <Ionicons name="checkmark-circle" size={22} color={palette.accent} />
                      ) : (
                        <View style={styles.themeOptionSpacer} />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
              <Pressable
                style={({ pressed }) => [styles.themeModalClose, pressed && { opacity: 0.8 }]}
                onPress={() => setThemeModalVisible(false)}
              >
                <Text style={styles.themeModalCloseText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: base.ink },
  loaderWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: {
    paddingHorizontal: 22,
    paddingBottom: 24,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  themeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  monthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  monthPillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sheet: {
    flex: 1,
    marginTop: -20,
    backgroundColor: base.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
  },
  sheetContent: {
    paddingHorizontal: 18,
    paddingBottom: 40,
    paddingTop: 8,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
    marginBottom: 16,
    marginTop: 10,
  },
  card: {
    backgroundColor: base.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#1e293b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.8)',
  },
  cardAccent: {
    borderLeftWidth: 4,
  },
  cardSavings: {
    borderLeftWidth: 4,
    borderLeftColor: base.mint,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 12,
  },
  iconBubble: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeadText: { flex: 1 },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: base.text,
  },
  cardSubtitle: {
    fontSize: 13,
    color: base.muted,
    marginTop: 4,
    lineHeight: 18,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: base.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: base.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: base.text,
    marginBottom: 14,
    backgroundColor: '#f8fafc',
  },
  inputMultiline: {
    minHeight: 76,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  dateFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  dateFieldInput: {
    flex: 1,
    marginBottom: 0,
    minWidth: 0,
  },
  dateCalBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
  todayBtn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    justifyContent: 'center',
  },
  todayBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  datePickerModalRoot: {
    flex: 1,
  },
  dateIosSheetWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  dateIosSheet: {
    backgroundColor: base.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
  },
  dateIosToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: base.border,
  },
  dateIosToolbarGhost: {
    fontSize: 17,
    fontWeight: '600',
    color: base.muted,
  },
  dateIosToolbarTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: base.text,
  },
  dateIosToolbarDone: {
    fontSize: 17,
    fontWeight: '700',
  },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnPressed: { opacity: 0.92 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  bigNumber: {
    fontSize: 34,
    fontWeight: '800',
    color: base.text,
    letterSpacing: -1,
  },
  savingsNumber: {
    fontSize: 26,
    fontWeight: '800',
    color: '#047857',
    letterSpacing: -0.5,
  },
  savingsDivider: {
    height: 1,
    backgroundColor: base.border,
    marginTop: 18,
    marginBottom: 14,
  },
  overallLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: base.text,
    marginBottom: 4,
  },
  overallHint: {
    fontSize: 13,
    color: base.muted,
    lineHeight: 18,
    marginBottom: 8,
  },
  overallNumber: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  historyLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'stretch',
  },
  historyLinkText: {
    fontSize: 15,
    fontWeight: '700',
  },
  statChips: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 88,
  },
  chipLabel: { fontSize: 11, color: base.muted, fontWeight: '600' },
  chipValue: { fontSize: 15, fontWeight: '700', color: base.text, marginTop: 2 },
  chipOp: { fontSize: 18, color: base.muted, fontWeight: '600' },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: base.text,
  },
  countBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countBadgeText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 24,
    backgroundColor: base.card,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: base.border,
    marginBottom: 8,
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '700',
    color: base.text,
  },
  emptySub: {
    marginTop: 6,
    fontSize: 14,
    color: base.muted,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: base.card,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: base.border,
    gap: 8,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMain: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: base.text },
  rowMeta: { fontSize: 14, color: base.muted, marginTop: 4 },
  rowActionBtn: { padding: 6 },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
  },
  modalBackdropFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15,23,42,0.55)',
  },
  modalAvoid: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
    width: '100%',
  },
  modalCard: {
    backgroundColor: base.card,
    borderRadius: 18,
    padding: 20,
    maxHeight: '88%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: base.text,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  modalBtnGhost: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  modalBtnGhostText: {
    fontSize: 16,
    fontWeight: '600',
    color: base.muted,
  },
  modalBtnPrimary: {
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 12,
  },
  modalBtnPrimaryText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  themeModalAvoid: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
    width: '100%',
  },
  themeModalCard: {
    backgroundColor: base.card,
    borderRadius: 18,
    padding: 20,
    paddingBottom: 14,
    maxHeight: '78%',
  },
  historyModalCard: {
    backgroundColor: base.card,
    borderRadius: 18,
    padding: 20,
    paddingBottom: 14,
    maxHeight: '82%',
  },
  historyToggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  historyTogglePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: '#f8fafc',
  },
  historyToggleLabel: {
    fontSize: 14,
  },
  historyModalList: {
    maxHeight: 400,
    marginHorizontal: -4,
  },
  historyEmptyText: {
    fontSize: 15,
    color: base.muted,
    textAlign: 'center',
    paddingVertical: 28,
    lineHeight: 22,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: base.border,
    gap: 12,
  },
  historyRowMain: { flex: 1, minWidth: 0 },
  historyRowMonth: {
    fontSize: 16,
    fontWeight: '700',
    color: base.text,
  },
  historyRowMeta: {
    fontSize: 12,
    color: base.muted,
    marginTop: 4,
    lineHeight: 16,
  },
  historyRowValue: {
    fontSize: 17,
    fontWeight: '800',
    color: base.text,
  },
  themeModalHint: {
    fontSize: 14,
    color: base.muted,
    marginBottom: 14,
    lineHeight: 20,
  },
  themeModalList: {
    maxHeight: 420,
    marginHorizontal: -4,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: base.border,
    gap: 12,
  },
  themeOptionSelected: {
    backgroundColor: '#f1f5f9',
  },
  themeOptionSwatch: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  themeOptionLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: base.text,
  },
  themeOptionSpacer: {
    width: 22,
    height: 22,
  },
  themeModalClose: {
    alignSelf: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 4,
  },
  themeModalCloseText: {
    fontSize: 16,
    fontWeight: '600',
    color: base.muted,
  },
});
