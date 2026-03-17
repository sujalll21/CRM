# 🎨 Calendar UI Guide - ClickUp Style

## Visual Layout

### List View (Default)
```
┌─────────────────────────────────────────────────────────┐
│  [📋 List View] [📅 Calendar View]                      │
│  [Today] [Upcoming] [Overdue] [Completed] [All Types ▼] │
└─────────────────────────────────────────────────────────┘

┌────────────────────┐ ┌────────────────────┐ ┌──────────────┐
│ 🔔 FollowUp        │ │ 👥 Meeting         │ │ ☎️ Call      │
│ Call John Smith    │ │ Team Sync Meeting  │ │ Client      │
│ Mar 12, 2026      │ │ Mar 14, 2026      │ │ Mar 15, 2026 │
│ [Complete] [✕]    │ │ [Complete] [✕]    │ │...           │
└────────────────────┘ └────────────────────┘ └──────────────┘
```

### Calendar View (New!)
```
┌──────────────────────────────────────────────────────────────────┐
│  [📋 List View] [📅 Calendar View]                               │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────┐ ┌──────────────────────────┐
│                                     │ │  📅 March 2026           │
│   MAIN CALENDAR                     │ │  ← [March 2026] →        │
│   ┌─────────────────────────────┐   │ │                          │
│   │ [Today] ← Back [Month ▼]    │   │ │  Sun Mon Tue Wed Thu Fri│
│   │                              │   │ │    1   2   3   4   5   6│
│   │  Sun Mon Tue Wed Thu Fri Sat │   │ │    7   8   9  10  11  12│
│   │                              │   │ │   13● 14 ● 15● 16 17  18│
│   │  1   2   3   4   5   6   7   │   │ │   19  20  21  22  23  24│
│   │  8   9  10  11  12●13● 14●  │   │ │   25  26  27  28  29  30│
│   │ 15● 16  17  18  19  20  21   │   │ │   31                    │
│   │                              │   │ │                          │
│   │ Each ● = event on that day  │   │ │  📌 Upcoming (7 days)    │
│   │ Click any day to navigate   │   │ │  ┌────────────────────┐ │
│   │ Click any event for details │   │ │  │ 🔔 Call John Smith │ │
│   │                              │   │ │  │ Mar 12 14:30       │ │
│   └─────────────────────────────┘   │ │  ├────────────────────┤ │
│                                      │ │  │ 👥 Team Sync       │ │
│                                      │ │  │ Mar 14 15:00       │ │
│                                      │ │  ├────────────────────┤ │
│                                      │ │  │ ☎️ Client Call     │ │
│                                      │ │  │ Mar 15 10:00       │ │
│                                      │ │  └────────────────────┘ │
│                                      │ │                          │
│                                      │ │  Today: 3 events       │
│                                      │ │  This Month: 47 events │
└──────────────────────────────────────┘ └──────────────────────────┘
```

---

## Component Hierarchy

```
RemindersPage
├── State
│   ├── viewMode: 'list' | 'calendar'
│   ├── activeTab: 'Today' | 'Upcoming' | 'Overdue' | 'Completed'
│   ├── typeFilter: 'All' | 'FollowUp' | 'Payment' | ...
│   └── allReminders: Reminder[]
│
├── View Toggle Buttons
│   ├── 📋 List View
│   └── 📅 Calendar View
│
└── Conditional Rendering
    │
    ├─ IF viewMode === 'list'
    │  ├── Filters (Tabs + Type selector)
    │  └── Reminder Cards (Grid 3-column)
    │
    └─ IF viewMode === 'calendar'
       ├── Grid (1 fr 1 fr 1 fr = 3 columns)
       │
       ├─ Column 1-2 (2/3 width)
       │  └── Calendar Component
       │      ├── Toolbar (Today, ←, →, views)
       │      ├── Month/Week/Day/Agenda view
       │      ├── Event Details Modal
       │      └── Create Event Modal
       │
       └─ Column 3 (1/3 width)
          └── CalendarWidget
              ├── Mini Calendar
              │   ├── Day headers
              │   ├── Date grid
              │   └── Empty days
              │
              ├── Upcoming Events List
              │   └── Event cards (5 max)
              │
              └── Statistics
                  ├── Today: X events
                  └── This Month: X events
```

---

## Event Type Colors

| Type | Color | Icon | Use Case |
|------|-------|------|----------|
| 🔔 Reminder | Indigo | Bell | General reminders |
| 👥 Meeting | Purple | Users | Team meetings |
| ☎️ Call | Pink | Phone | Phone calls |
| ↪️ Follow-up | Amber | Share2 | Follow-up tasks |

### In Calendar
```
Reminder: bg-indigo-100 border-indigo-500
Meeting:  bg-purple-100 border-purple-500
Call:     bg-pink-100    border-pink-500
FollowUp: bg-amber-100   border-amber-500
```

---

## Interaction Flows

### Opening Calendar View
```
User clicks [📅 Calendar View]
    ↓
setViewMode('calendar')
    ↓
convertRemindersToEvents() called
    ↓
allReminders → events[] with date conversions
    ↓
Calendar renders with:
  ├─ Big calendar (left 2/3)
  └─ Widget (right 1/3)
```

### Clicking an Event
```
User clicks on event in calendar
    ↓
onEventSelect triggered
    ↓
Modal shows:
  ├─ Title
  ├─ Description
  ├─ Start/End time
  ├─ Event type
  └─ Close button
```

### Selecting a Date
```
User clicks on date cell
    ↓
onDateSelect triggered
    ↓
Can be used for:
  ├─ Filtering to that date
  ├─ Creating new event
  └─ Navigating calendar
```

### Widget Event Click
```
User clicks event in upcoming list
    ↓
onEventClick triggered
    ↓
handleMarkComplete() called
    ↓
Reminder marked as complete
    ↓
Calendar refreshes
    ↓
Widget updates
```

---

## View Modes Explained

### Month View
```
┌─────────────────────────────────┐
│ Mo Tu We Th Fr Sa Su            │
│  1  2  3  4  5  6  7            │
│  8  9 10 11 12 13 14            │
│ 15 16 17 18 19 20 21            │
│ 22 23 24 25 26 27 28            │
│ 29 30 31                         │
│                                 │
│ ✓ See full month at once        │
│ ✓ Event dots on each day        │
│ ✓ Click to see details          │
│ ✗ Limited time detail           │
└─────────────────────────────────┘
```

### Week View
```
┌────────────────────────────────────┐
│ Mon Tue Wed Thu Fri Sat Sun        │
│ 11  12  13  14  15  16  17        │
│                                   │
│ 09:00 │                           │
│ 10:00 │ ┌─────────────────────┐   │
│ 11:00 │ │ Team Meeting        │   │
│ 12:00 │ ├─────────────────────┤   │
│       │ │ 10:00-11:30         │   │
│       │ └─────────────────────┘   │
│ 14:00 │                 ┌────┐    │
│ 15:00 │                 │Call│    │
│ 16:00 │                 └────┘    │
│                                   │
│ ✓ See specific times              │
│ ✓ Detailed schedule               │
│ ✓ Better for planning             │
│ ✗ Can't see full month            │
└────────────────────────────────────┘
```

### Day View
```
┌────────────────────────────────┐
│ Monday, March 11, 2026         │
│                                │
│ 09:00 ┌──────────────────────┐ │
│       │ Team Standup         │ │
│       │ 09:00-09:30          │ │
│ 10:00 ├──────────────────────┤ │
│       │ Review PR            │ │
│ 11:00 ├──────────────────────┤ │
│       │ Lunch                │ │
│ 12:00 ├──────────────────────┤ │
│ 14:00 │ Client Call          │ │
│       │ 14:00-15:00          │ │
│ 15:00 ├──────────────────────┤ │
│       │ Follow-up emails     │ │
│ 16:00 ├──────────────────────┤ │
│                                │
│ ✓ Maximum detail               │
│ ✓ Hour-by-hour plan            │
│ ✗ Only one day visible         │
└────────────────────────────────┘
```

### Agenda View
```
┌────────────────────────────────────┐
│ Agenda - Week of March 11, 2026    │
│                                    │
│ Mon, Mar 11                        │
│ 09:00 - 09:30  Team Standup       │
│ 14:00 - 15:00  Client Call        │
│                                    │
│ Tue, Mar 12                        │
│ 10:00 - 11:00  Review PR          │
│ 15:00 - 16:00  Call John          │
│                                    │
│ Wed, Mar 13                        │
│ 09:00 - 10:00  Planning           │
│                                    │
│ ✓ Chronological list              │
│ ✓ See all week at glance           │
│ ✓ Simple format                    │
│ ✗ Less visual                      │
└────────────────────────────────────┘
```

---

## Responsive Behavior

### Desktop (lg)
```
┌─────────────────────────────────────────┐
│ [List] [Calendar]                       │
├─────────────────────────┬─────────────┤
│                         │             │
│   Big Calendar (2/3)    │ Widget(1/3) │
│                         │             │
│                         │             │
├─────────────────────────┴─────────────┤
```

### Tablet (md)
```
┌────────────────────────────┐
│ [List] [Calendar]          │
├────────────────┬───────────┤
│ Calendar (2/3) │Widget(1/3)│
│                │           │
└────────────────┴───────────┘
```

### Mobile (sm)
```
┌──────────────────┐
│ [List] [Calendar]│
├──────────────────┤
│  Calendar        │
│  (Full width)    │
│                  │
├──────────────────┤
│ Widget           │
│ (Full width)     │
│                  │
└──────────────────┘
```

---

## Styling Details

### Calendar Header
```css
Toolbar buttons:
- Gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
- Padding: 8px 16px
- Border radius: 6px
- Hover: translateY(-2px) + shadow
- Active: reversed gradient + shadow
```

### Event Cards
```css
Background: White with 95% opacity
Border: 2px solid (color-specific)
Border radius: 6px
Hover: Cursor pointer, slight scale
Colors:
  - Indigo: #6366f1 border
  - Purple: #8b5cf6 border
  - Pink: #ec4899 border
  - Amber: #f59e0b border
```

### Widget
```css
Background: White
Border: 1px solid #e5e7eb
Border radius: 8px
Padding: 16px
Shadow: 0 1px 3px rgba(0,0,0,0.1)
```

---

## Accessibility

✅ **Keyboard Navigation**
- Tab through events
- Enter to select
- Arrow keys to navigate dates
- Esc to close modals

✅ **Screen Readers**
- Proper ARIA labels
- Semantic HTML
- Event descriptions

✅ **Color Contrast**
- All text meets WCAG AA
- Not relying on color alone
- Icons with labels

✅ **Mobile Touch**
- Large touch targets
- Swipe navigation (future)
- Long-press support (future)

---

## Performance Notes

- **Efficient Rendering**: React memo for event components
- **Date Calculations**: date-fns library (tree-shakable)
- **Style Optimization**: CSS-in-JS with Tailwind
- **Bundle Size**: ~45KB for calendar libraries
- **Memory**: Events stored in state (not re-fetched)

---

## 🎯 User Tips

1. **Quick Switch**: Use buttons to toggle views instantly
2. **Multiple Views**: Try different calendar views for different tasks
3. **Planning**: Use Month for overview, Week for details
4. **Mobile**: Optimized for touch, try pinch to zoom (in future)
5. **Reminders**: Complete events to keep calendar clean

---

This calendar system works seamlessly with your existing reminder system while adding
professional project management capabilities similar to ClickUp! 🚀
