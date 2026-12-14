export const features = [
  {
    slug: 'automatic-expense-tracking',
    name: 'Automatic Expense Tracking',
    media: 'transactions',
    hint: 'Catch eligible UPI payments from alerts.',
    title: 'Automatic Expense Tracker for UPI in India | Zeno Finance',
    heading: 'Keep up with every little payment.',
    description:
      'Turn supported Android payment notifications into expense entries with Zeno Finance. Review your UPI and card spending in one place.',
    problem: 'Three payments before lunch',
    story:
      'A ₹40 tea, a ₹75 ride and a ₹120 lunch can disappear into three different payment histories. Smart Auto-Track brings eligible purchases into one list for you to check.',
    steps: [
      'Enable Notification Access in Android settings.',
      'Zeno looks for payment details in supported alerts on your phone.',
      'Check the amount and category against the payment. Use Quick Add for anything missing.',
    ],
    preview: 'Review recorded expenses in the Transactions list',
    questions: [
      [
        'Does Zeno read my text messages?',
        'Zeno uses Android Notification Access. It has no permission to read or receive SMS and doesn’t connect directly to your bank.',
      ],
      [
        'Why might a purchase be missing?',
        'An app may suppress the notification or use an unfamiliar format. Check your payment history before adding a missing entry.',
      ],
    ],
    related: [1, 4],
    guide: 0,
  },
  {
    slug: 'quick-add',
    name: 'Quick Add',
    media: 'quick',
    hint: 'Log cash from an Android shortcut.',
    title: 'Quick Expense Entry with Android Shortcuts | Zeno Finance',
    heading: 'Log it while it’s fresh.',
    description:
      'Record a cash purchase with Quick Add. Open a small expense form from an Android shortcut, enter the amount and get back to your day.',
    problem: 'Cash leaves no alert',
    story:
      'You pay ₹60 for an auto and step out into a busy street. By dinner, you remember the ride but the fare is a guess. Quick Add puts the entry form within reach.',
    steps: [
      'Open the Quick Settings tile or use a launcher or home shortcut.',
      'Type the amount in the overlay. Add a description to jog your memory.',
      'Choose a category and save. Check the new entry in your recent transactions.',
    ],
    preview: 'Enter a purchase in the Quick Add overlay from the Android home screen',
    questions: [
      [
        'Can I use the volume key?',
        'On supported devices you can enable the optional Accessibility Service and double-press volume down. The service detects the shortcut without reading your screen.',
      ],
      [
        'Do I need accessibility access for the tile?',
        'No. Use the Quick Settings tile or launcher shortcut if your device offers it. The web demo only simulates the form.',
      ],
    ],
    related: [0, 3],
    guide: 1,
  },
  {
    slug: 'zeno-ai',
    name: 'Zeno AI',
    media: 'ai',
    hint: 'Ask where your money went.',
    title: 'AI Expense Tracker for Android in India | Zeno AI',
    heading: 'Ask your money a question.',
    description:
      'Explore your recorded spending with Zeno AI. Ask about recent expenses, compare months and see the purchases behind a change, on your device.',
    problem: 'What changed this month?',
    story:
      'A total of ₹8,400 looks high. Was it lunch at work or the weekend train tickets? Start with the total and follow the trail back to individual payments.',
    steps: [
      'Open Zeno AI and ask about this month’s spending.',
      'Compare the categories behind the change.',
      'Check individual purchases before drawing conclusions.',
    ],
    preview: 'Zeno AI lists expenses and compares spending across months',
    questions: [
      [
        'Where does the conversation run?',
        'Zeno AI processes queries and insights locally on your device without an external language model API.',
      ],
      [
        'Can I rely on the totals?',
        'Answers depend on the entries you have recorded and may contain errors. Verify important figures against your statements. Zeno AI provides information only.',
      ],
    ],
    related: [3, 4],
    guide: 1,
  },
  {
    slug: 'budget-tracker',
    name: 'Budget Tracker',
    media: 'budget',
    hint: 'See how much is left this month.',
    title: 'Monthly Budget Tracker App for Android | Zeno Finance',
    heading: 'Know when to slow down.',
    description:
      'Set a monthly spending limit in Zeno Finance. See how much of your budget you’ve used and which categories account for the biggest share.',
    problem: 'Halfway through payday to payday',
    story:
      'Two weeks down, and ₹8,400 spent. That leaves very different room for the rest of the month on a ₹10,000 budget compared with ₹15,000.',
    steps: [
      'Choose a limit based on a typical month.',
      'Check the ring to see the share you’ve spent.',
      'Open a category to find the purchases behind it.',
    ],
    preview: 'Review the monthly budget ring and open spending by category',
    questions: [
      ['What happens if I go over?', 'Zeno shows the overspend. It cannot block purchases or move money.'],
      [
        'Why does the total differ from my bank balance?',
        'The tracker counts recorded spending against your chosen limit. A bank balance also reflects deposits, transfers and other activity.',
      ],
    ],
    related: [2, 1, 5],
    guide: 1,
  },
  {
    slug: 'privacy-and-offline',
    name: 'Privacy & Offline',
    media: 'weekly',
    hint: 'Keep your ledger on your device.',
    title: 'Offline Expense Tracker for Android | Zeno Finance',
    heading: 'Your ledger stays with you.',
    description:
      'Track expenses offline with Zeno Finance. Keep financial records on your Android device and choose whether to share analytics or crash reports.',
    problem: 'No signal on the train',
    story:
      'You buy a snack with cash as the train leaves the station. Record it in Guest Mode and review your week even when you have no connection.',
    steps: [
      'Use Guest Mode for local tracking without a sign-in.',
      'Record expenses and review your saved spending offline.',
      'Export a JSON or CSV copy when needed. Keep it safe because exports are readable plaintext.',
    ],
    preview: 'Weekly spending summary from the Zeno Android app',
    questions: [
      [
        'Does signing in back up my ledger?',
        'No. Signing in preserves your account and entitlements. Your financial database is excluded from Android cloud backup, though Android device transfer can carry it over.',
      ],
      [
        'Where can I change consent?',
        'Open Profile → Privacy & Data → Privacy Consents. Product analytics and crash diagnostics are separate choices, both off by default.',
      ],
    ],
    related: [0, 2, 5],
    guide: 1,
  },
  {
    slug: 'subscription-tracker',
    name: 'Subscription Tracker',
    media: 'subscriptions',
    hint: 'See recurring costs and renewal dates.',
    title: 'Subscription Tracker for Android | Zeno Finance',
    heading: 'Know what renews next.',
    description:
      'Keep recurring costs in view with a monthly average, upcoming payments, subscription details and a renewal calendar in Zeno Finance.',
    problem: 'Small renewals add up',
    story:
      'A mobile plan and two streaming services renew on different days. The Subscriptions view brings their amounts and renewal dates together, so the next charge is easier to plan for.',
    steps: [
      'Open Subscriptions to review active items, monthly average and payments due soon.',
      'Open an item to check its renewal date, category, account and billing history.',
      'Use the calendar to scan upcoming renewals, or Add New to record another recurring cost.',
    ],
    preview: 'Zeno Subscriptions shows recurring costs, renewal dates and a calendar',
    questions: [
      [
        'Does Zeno pay or cancel subscriptions for me?',
        'No. The tracker helps you review recurring costs. Payments and cancellations remain with each provider.',
      ],
      [
        'Is this the same as Zeno Plus?',
        'No. Subscription Tracker is for recurring expenses you record. Zeno Plus is a separate app subscription.',
      ],
    ],
    related: [3, 4],
    guide: 1,
  },
] as const

export type Feature = (typeof features)[number]
export const guides = [
  {
    slug: 'how-to-track-upi-expenses',
    heading: 'How to Track Your UPI Expenses in India',
    media: 'transactions',
    description:
      'Reconcile payments across UPI apps, avoid counting transfers twice and build a simple spending sheet using a worked example.',
    intro:
      'Start with yesterday. If you used two UPI apps, open both histories and pick the same date. Your first goal is a list of purchases you can explain.',
    sections: [
      [
        'Start with completed payments',
        'A QR code at a tea stall may show a person’s name in your history. Add a short note while you remember the shop. Keep pending or failed payments aside until you confirm the result. Google Pay’s history covers transactions made through that app. For a wider check, compare each linked account’s statement and match uncertain payments by UPI transaction ID.',
      ],
      [
        'Give each payment one row',
        'In a spreadsheet, put Date, Payee, Amount, Category and Reference in columns A to E. Use a private reference to match duplicates across the bank and app. A payment appearing in both places gets one row. Mark transfers between your own accounts as Transfer and leave them out of purchases.',
      ],
      [
        'Try a three-row check',
        'Suppose you see ₹40 at the tea stall, ₹180 for groceries and ₹500 sent to your second account. Your account shows ₹720 going out. Your purchases total ₹220. With these entries in rows 2 to 4, use =SUMIF(D2:D4,"<>Transfer",C2:C4) for the purchase total. Record a confirmed refund as a negative amount in the original category.',
      ],
      [
        'Decide what to automate',
        'If entering every QR payment gets tedious, try notification tracking for a day. With your permission Zeno can log eligible payment alerts locally. Compare entries with the same day’s history, correct duplicate alerts and fill gaps manually. Without Notification Access, use the same evening check with a notebook or spreadsheet.',
      ],
      [
        'Keep small payments visible',
        'At the end of the week, filter for purchases under ₹100. Group recurring stops together. Five ₹40 teas become one understandable ₹200 line in your weekly review. Keep the individual entries so you can still trace a discrepancy.',
      ],
    ],
    related: [0, 1],
  },
  {
    slug: 'how-to-track-daily-expenses',
    heading: 'How to Track Daily Expenses Without Getting Overwhelmed',
    media: 'weekly',
    description:
      'Build a daily expense routine around cash, digital payments and a weekly review. Use a sample day to choose categories and set a realistic budget.',
    intro:
      'A missed day often turns into a backlog. Pick one moment you already have every day, like plugging in your phone at night, and use it to close out today.',
    sections: [
      [
        'Use a short list you can remember',
        'Start with food, transport, bills and other. Pick one place to keep the list. A phone note works. Write the amount, what you bought and the category. Split a category only when it answers a question you care about, like how much of food is takeaway.',
      ],
      [
        'Capture what will disappear first',
        'Write down cash when you hand it over. For digital payments, use your transaction history at night or let a supported notification create an entry. Before copying a payment, check if it is already there. Count a cash purchase once and keep the ATM withdrawal separate as a transfer.',
      ],
      [
        'Close the day in three lines',
        'Try ₹60 for a cash ride, ₹120 for a UPI lunch and ₹35 for a snack. That’s ₹215, with ₹155 for food and ₹60 for transport. If lunch was logged automatically, add just the ride and snack. If you miss a day, recover digital entries and leave an explicit gap for unknown cash.',
      ],
      [
        'Review one category each week',
        'Every Sunday, total the categories and look for one unusual item. A ₹900 train ticket can explain a jump in transport. Keep the ticket in the total but mark it as occasional so you can compare ordinary weeks.',
      ],
      [
        'Turn a month into a working limit',
        'At month end, separate recurring bills from everyday expenses. If four typical weeks of transport cost ₹450 each, ₹1,800 covers 28 days. Allow for extra commute days and known trips before choosing next month’s figure. Check the remaining amount midway through the month and adjust if the plan missed a regular cost.',
      ],
    ],
    related: [1, 3],
  },
] as const
