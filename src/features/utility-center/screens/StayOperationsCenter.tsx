import React, {useMemo, useState} from 'react';
import {StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import type {UtilityArea} from '../../../app/guest-utility/GuestUtilityNavigator';
import type {
  ActivityRecord,
  AssistanceCategory,
  AssistanceRequest,
  DayPlanEntry,
  PlanCategory,
  WorkflowStatus,
} from '../../../domain/guest-services/models';
import {Chip, EmptyStateView, GlassCard, PrimaryGreenButton, Screen, ScreenHeader, SecondaryGraphiteButton} from '../../../shared/design-system/uiKit';
import {localPreferenceKeys, useLocalPreference} from '../../../shared/persistence/useLocalPreference';
import {palette} from '../../../shared/theme/visualTokens';
import {StayDashboard} from '../../dashboard/screens/StayDashboard';

type CenterMode = 'overview' | 'plan' | 'requests' | 'activity';

const modes: {key: CenterMode; label: string}[] = [
  {key: 'overview', label: 'Overview'},
  {key: 'plan', label: 'My Day'},
  {key: 'requests', label: 'Requests'},
  {key: 'activity', label: 'History'},
];

const planTemplates: {title: string; category: PlanCategory; location: string}[] = [
  {title: 'Breakfast reservation', category: 'Dining', location: 'Signature Restaurant'},
  {title: 'Poker tournament check-in', category: 'Casino', location: 'Frontier Poker Room'},
  {title: 'Spa appointment', category: 'Wellness', location: 'Wellness Spa'},
  {title: 'Evening show', category: 'Event', location: 'Casino Event Stage'},
  {title: 'Scheduled pickup', category: 'Transport', location: 'Main entrance'},
];

const timeOptions = ['08:00', '10:30', '13:00', '16:00', '19:00', '21:30'];
const requestCategories: AssistanceCategory[] = ['Housekeeping', 'Fresh towels', 'Technical help', 'Concierge', 'Accessibility'];
const requestTimes = ['As soon as possible', 'Within 30 min', 'After 18:00', 'Tomorrow morning'];

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
}

function formatStamp(value: string) {
  return new Date(value).toLocaleString('en-US', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
}

function statusColor(status: ActivityRecord['status']) {
  if (status === 'Completed') { return palette.emerald; }
  if (status === 'Cancelled') { return palette.danger; }
  if (status === 'In progress' || status === 'Accepted') { return palette.gold; }
  return palette.textSecondary;
}

export function StayOperationsCenter({onOpenArea}: {onOpenArea: (area: UtilityArea) => void}) {
  const [mode, setMode] = useState<CenterMode>('overview');
  const [dayPlan, setDayPlan] = useLocalPreference<DayPlanEntry[]>(localPreferenceKeys.dayPlan, []);
  const [requests, setRequests] = useLocalPreference<AssistanceRequest[]>(localPreferenceKeys.assistanceRequests, []);
  const [activity, setActivity] = useLocalPreference<ActivityRecord[]>(localPreferenceKeys.activityHistory, []);
  const [selectedTemplate, setSelectedTemplate] = useState(planTemplates[0]);
  const [selectedTime, setSelectedTime] = useState(timeOptions[0]);
  const [requestCategory, setRequestCategory] = useState<AssistanceCategory>('Housekeeping');
  const [requestTime, setRequestTime] = useState(requestTimes[0]);
  const [requestNote, setRequestNote] = useState('');

  const sortedPlan = useMemo(() => [...dayPlan].sort((a, b) => a.time.localeCompare(b.time)), [dayPlan]);
  const sortedActivity = useMemo(() => [...activity].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [activity]);

  const addActivity = (record: Omit<ActivityRecord, 'id' | 'createdAt'>) => {
    setActivity(current => [{...record, id: createId('activity'), createdAt: new Date().toISOString()}, ...current].slice(0, 80));
  };

  const addPlanEntry = () => {
    const now = new Date().toISOString();
    setDayPlan(current => [...current, {id: createId('plan'), ...selectedTemplate, time: selectedTime, completed: false, createdAt: now}]);
    addActivity({title: selectedTemplate.title, detail: `${selectedTime} · ${selectedTemplate.location}`, status: 'Scheduled', kind: 'plan'});
  };

  const togglePlanEntry = (entry: DayPlanEntry) => {
    const completed = !entry.completed;
    setDayPlan(current => current.map(item => item.id === entry.id ? {...item, completed} : item));
    addActivity({title: entry.title, detail: completed ? 'Marked complete' : 'Returned to today’s plan', status: completed ? 'Completed' : 'Scheduled', kind: 'plan'});
  };

  const removePlanEntry = (entry: DayPlanEntry) => {
    setDayPlan(current => current.filter(item => item.id !== entry.id));
    addActivity({title: entry.title, detail: 'Removed from today’s plan', status: 'Cancelled', kind: 'plan'});
  };

  const submitAssistanceRequest = () => {
    const now = new Date().toISOString();
    const request: AssistanceRequest = {id: createId('request'), category: requestCategory, note: requestNote.trim(), preferredTime: requestTime, status: 'Sent', createdAt: now, updatedAt: now};
    setRequests(current => [request, ...current]);
    addActivity({title: requestCategory, detail: requestTime, status: 'Sent', kind: 'assistance'});
    setRequestNote('');
  };

  const updateRequestStatus = (request: AssistanceRequest, status: WorkflowStatus) => {
    const updatedAt = new Date().toISOString();
    setRequests(current => current.map(item => item.id === request.id ? {...item, status, updatedAt} : item));
    addActivity({title: request.category, detail: request.note || request.preferredTime, status, kind: 'assistance'});
  };

  const nextStatus = (status: WorkflowStatus): WorkflowStatus | null => {
    if (status === 'Sent') { return 'Accepted'; }
    if (status === 'Accepted') { return 'In progress'; }
    if (status === 'In progress') { return 'Completed'; }
    return null;
  };

  if (mode === 'overview') {
    return (
      <View style={styles.fullScreen}>
        <StayDashboard onOpenArea={onOpenArea} />
        <ModeDock mode={mode} onChange={setMode} />
      </View>
    );
  }

  return (
    <View style={styles.fullScreen}>
      <Screen contentStyle={styles.centerContent}>
        <ScreenHeader
          title={mode === 'plan' ? 'My Day Planner' : mode === 'requests' ? 'Assistance Center' : 'Status History'}
          subtitle={mode === 'plan' ? 'Build a practical timeline for your stay.' : mode === 'requests' ? 'Create and track service requests.' : 'A saved timeline of your actions and updates.'}
        />
        {mode === 'plan' ? (
          <>
            <GlassCard style={styles.builderCard}>
              <Text style={styles.cardTitle}>Add to today</Text>
              <Text style={styles.fieldLabel}>Activity</Text>
              <View style={styles.optionGrid}>
                {planTemplates.map(template => (
                  <TouchableOpacity key={template.title} onPress={() => setSelectedTemplate(template)} style={[styles.templateOption, selectedTemplate.title === template.title && styles.templateOptionActive]}>
                    <Text style={styles.templateCategory}>{template.category.toUpperCase()}</Text>
                    <Text style={[styles.templateTitle, selectedTemplate.title === template.title && styles.selectedText]}>{template.title}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.fieldLabel}>Start time</Text>
              <View style={styles.chipWrap}>{timeOptions.map(time => <Chip key={time} label={time} active={selectedTime === time} onPress={() => setSelectedTime(time)} />)}</View>
              <PrimaryGreenButton title="Add to my day" onPress={addPlanEntry} />
            </GlassCard>
            <Text style={styles.sectionTitle}>Today’s timeline</Text>
            {sortedPlan.length === 0 ? <EmptyStateView title="No activities yet" message="Add a dining, casino, wellness or transport item above." /> : sortedPlan.map(entry => (
              <GlassCard key={entry.id} style={[styles.timelineCard, entry.completed && styles.completedCard]}>
                <View style={styles.timeColumn}><Text style={styles.timeText}>{entry.time}</Text><View style={styles.timelineDot} /></View>
                <View style={styles.flexCopy}><Text style={[styles.itemTitle, entry.completed && styles.completedText]}>{entry.title}</Text><Text style={styles.itemDetail}>{entry.category} · {entry.location}</Text><View style={styles.inlineActions}><TouchableOpacity onPress={() => togglePlanEntry(entry)}><Text style={styles.actionText}>{entry.completed ? 'Reopen' : 'Complete'}</Text></TouchableOpacity><TouchableOpacity onPress={() => removePlanEntry(entry)}><Text style={styles.removeText}>Remove</Text></TouchableOpacity></View></View>
              </GlassCard>
            ))}
          </>
        ) : null}
        {mode === 'requests' ? (
          <>
            <GlassCard style={styles.builderCard}>
              <Text style={styles.cardTitle}>New service request</Text>
              <Text style={styles.fieldLabel}>Request type</Text>
              <View style={styles.chipWrap}>{requestCategories.map(category => <Chip key={category} label={category} active={requestCategory === category} onPress={() => setRequestCategory(category)} />)}</View>
              <Text style={styles.fieldLabel}>Preferred time</Text>
              <View style={styles.chipWrap}>{requestTimes.map(time => <Chip key={time} label={time} active={requestTime === time} onPress={() => setRequestTime(time)} />)}</View>
              <Text style={styles.fieldLabel}>Details (optional)</Text>
              <TextInput value={requestNote} onChangeText={setRequestNote} placeholder="Room location, quantity or helpful details" placeholderTextColor={palette.mutedText} multiline maxLength={240} style={styles.noteInput} />
              <PrimaryGreenButton title="Send to service desk" onPress={submitAssistanceRequest} />
            </GlassCard>
            <Text style={styles.sectionTitle}>Tracked requests</Text>
            {requests.length === 0 ? <EmptyStateView title="No requests" message="Your service requests and their current status will appear here." /> : requests.map(request => {
              const next = nextStatus(request.status);
              return (
                <GlassCard key={request.id} style={styles.requestCard}>
                  <View style={styles.rowBetween}><Text style={styles.itemTitle}>{request.category}</Text><View style={[styles.statusPill, {borderColor: statusColor(request.status)}]}><Text style={[styles.statusText, {color: statusColor(request.status)}]}>{request.status}</Text></View></View>
                  <Text style={styles.itemDetail}>{request.preferredTime} · Updated {formatStamp(request.updatedAt)}</Text>
                  {request.note ? <Text style={styles.requestNote}>{request.note}</Text> : null}
                  {next ? <View style={styles.buttonRow}><SecondaryGraphiteButton title="Cancel" onPress={() => updateRequestStatus(request, 'Cancelled')} style={styles.flexButton} /><PrimaryGreenButton title={`Mark ${next}`} onPress={() => updateRequestStatus(request, next)} style={styles.flexButton} /></View> : null}
                </GlassCard>
              );
            })}
          </>
        ) : null}
        {mode === 'activity' ? (
          <>
            <View style={styles.summaryRow}><SummaryMetric value={activity.length} label="Updates" /><SummaryMetric value={requests.filter(item => item.status === 'Completed').length} label="Completed" /><SummaryMetric value={dayPlan.filter(item => !item.completed).length} label="Planned" /></View>
            {sortedActivity.length === 0 ? <EmptyStateView title="History is empty" message="Plan items and service updates are recorded automatically." /> : sortedActivity.map(record => (
              <GlassCard key={record.id} style={styles.activityCard}><View style={[styles.activityMark, {backgroundColor: statusColor(record.status)}]} /><View style={styles.flexCopy}><View style={styles.rowBetween}><Text style={styles.itemTitle}>{record.title}</Text><Text style={[styles.statusText, {color: statusColor(record.status)}]}>{record.status}</Text></View><Text style={styles.itemDetail}>{record.detail}</Text><Text style={styles.timestamp}>{formatStamp(record.createdAt)}</Text></View></GlassCard>
            ))}
          </>
        ) : null}
      </Screen>
      <ModeDock mode={mode} onChange={setMode} />
    </View>
  );
}

function ModeDock({mode, onChange}: {mode: CenterMode; onChange: (mode: CenterMode) => void}) {
  return <View style={styles.modeDock}>{modes.map(item => <TouchableOpacity key={item.key} onPress={() => onChange(item.key)} style={[styles.modeButton, mode === item.key && styles.modeButtonActive]}><Text style={[styles.modeLabel, mode === item.key && styles.modeLabelActive]}>{item.label}</Text></TouchableOpacity>)}</View>;
}

function SummaryMetric({value, label}: {value: number; label: string}) {
  return <GlassCard style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></GlassCard>;
}

const styles = StyleSheet.create({
  fullScreen: {flex: 1},
  centerContent: {paddingTop: 116},
  modeDock: {position: 'absolute', top: 44, left: 18, right: 18, zIndex: 20, flexDirection: 'row', padding: 4, borderRadius: 15, backgroundColor: 'rgba(17,23,21,0.96)', borderWidth: 1, borderColor: palette.divider},
  modeButton: {flex: 1, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 11}, modeButtonActive: {backgroundColor: palette.emerald},
  modeLabel: {color: palette.textSecondary, fontSize: 10, fontWeight: '900'}, modeLabelActive: {color: palette.background},
  builderCard: {padding: 16, marginBottom: 20}, cardTitle: {color: palette.textPrimary, fontSize: 19, fontWeight: '900'},
  fieldLabel: {color: palette.textSecondary, fontSize: 12, fontWeight: '900', marginTop: 16, marginBottom: 9},
  optionGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4}, templateOption: {width: '50%', minHeight: 76, padding: 11, borderRadius: 14, borderWidth: 1, borderColor: palette.divider, backgroundColor: palette.graphite, transform: [{scale: 0.97}]},
  templateOptionActive: {borderColor: palette.emerald, backgroundColor: palette.greenGlass}, templateCategory: {color: palette.emerald, fontSize: 8, fontWeight: '900', letterSpacing: 1}, templateTitle: {color: palette.textSecondary, fontSize: 12, lineHeight: 16, fontWeight: '800', marginTop: 6}, selectedText: {color: palette.textPrimary},
  chipWrap: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8}, sectionTitle: {color: palette.textPrimary, fontSize: 19, fontWeight: '900', marginBottom: 12},
  timelineCard: {padding: 15, flexDirection: 'row', marginBottom: 10}, completedCard: {opacity: 0.7}, timeColumn: {width: 62, alignItems: 'center'}, timeText: {color: palette.emerald, fontSize: 15, fontWeight: '900'}, timelineDot: {width: 9, height: 9, borderRadius: 5, backgroundColor: palette.emerald, marginTop: 12},
  flexCopy: {flex: 1}, itemTitle: {color: palette.textPrimary, fontSize: 15, fontWeight: '900', flexShrink: 1}, completedText: {textDecorationLine: 'line-through'}, itemDetail: {color: palette.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 4}, inlineActions: {flexDirection: 'row', gap: 20, marginTop: 12}, actionText: {color: palette.emerald, fontSize: 12, fontWeight: '900'}, removeText: {color: palette.danger, fontSize: 12, fontWeight: '900'},
  noteInput: {minHeight: 88, borderRadius: 14, borderWidth: 1, borderColor: palette.divider, backgroundColor: palette.graphite, color: palette.textPrimary, padding: 13, textAlignVertical: 'top', marginBottom: 14},
  requestCard: {padding: 16, marginBottom: 10}, rowBetween: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10}, statusPill: {borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4}, statusText: {fontSize: 10, fontWeight: '900'}, requestNote: {color: palette.textPrimary, fontSize: 13, lineHeight: 19, marginTop: 12}, buttonRow: {flexDirection: 'row', gap: 9, marginTop: 14}, flexButton: {flex: 1},
  summaryRow: {flexDirection: 'row', gap: 8, marginBottom: 16}, metric: {flex: 1, padding: 13, alignItems: 'center'}, metricValue: {color: palette.emerald, fontSize: 23, fontWeight: '900'}, metricLabel: {color: palette.textSecondary, fontSize: 10, fontWeight: '800', marginTop: 3},
  activityCard: {padding: 14, flexDirection: 'row', gap: 12, marginBottom: 9}, activityMark: {width: 9, height: 9, borderRadius: 5, marginTop: 5}, timestamp: {color: palette.mutedText, fontSize: 10, marginTop: 7},
});
