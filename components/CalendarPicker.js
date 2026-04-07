import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const WEEK_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function CalendarPicker({
  value,
  onChange,
  accent,
  accentSoft,
  muted,
  ink,
  border,
}) {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(value));

  useEffect(() => {
    setViewMonth(startOfMonth(value));
  }, [value.getTime()]);

  const { year, monthIndex, leadingBlanks, daysInMonth, headerLabel } = useMemo(() => {
    const y = viewMonth.getFullYear();
    const m = viewMonth.getMonth();
    const firstDow = new Date(y, m, 1).getDay();
    const dim = new Date(y, m + 1, 0).getDate();
    const label = new Date(y, m, 1).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
    return {
      year: y,
      monthIndex: m,
      leadingBlanks: firstDow,
      daysInMonth: dim,
      headerLabel: label,
    };
  }, [viewMonth]);

  const rows = useMemo(() => {
    const cells = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    const out = [];
    for (let i = 0; i < cells.length; i += 7) {
      out.push(cells.slice(i, i + 7));
    }
    return out;
  }, [leadingBlanks, daysInMonth]);

  const goPrev = () => {
    setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  };

  const goNext = () => {
    setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  };

  const today = new Date();

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Pressable
          onPress={goPrev}
          style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.65 }]}
          accessibilityLabel="Previous month"
          hitSlop={10}
        >
          <Ionicons name="chevron-back" size={22} color={accent} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: ink }]}>{headerLabel}</Text>
        <Pressable
          onPress={goNext}
          style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.65 }]}
          accessibilityLabel="Next month"
          hitSlop={10}
        >
          <Ionicons name="chevron-forward" size={22} color={accent} />
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEK_LABELS.map((c, i) => (
          <Text key={`w-${i}`} style={[styles.weekday, { color: muted }]}>
            {c}
          </Text>
        ))}
      </View>

      {rows.map((week, wi) => (
        <View key={wi} style={styles.dayRow}>
          {week.map((day, di) => {
            const key = `${wi}-${di}`;
            if (day == null) {
              return <View key={key} style={styles.dayCell} />;
            }
            const cellDate = new Date(year, monthIndex, day);
            const isSelected = sameDay(cellDate, value);
            const isToday = sameDay(cellDate, today);
            return (
              <Pressable
                key={key}
                onPress={() => onChange(cellDate)}
                style={({ pressed }) => [
                  styles.dayCell,
                  isSelected && { backgroundColor: accentSoft },
                  isToday && !isSelected && styles.todayRing,
                  isToday && !isSelected && { borderColor: border },
                  pressed && { opacity: 0.85 },
                ]}
                accessibilityLabel={`${headerLabel} ${day}`}
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[
                    styles.dayNum,
                    { color: ink },
                    isSelected && { color: accent, fontWeight: '800' },
                  ]}
                >
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  navBtn: {
    padding: 4,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },
  dayRow: {
    flexDirection: 'row',
  },
  dayCell: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  todayRing: {
    borderWidth: 1,
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '600',
  },
});
