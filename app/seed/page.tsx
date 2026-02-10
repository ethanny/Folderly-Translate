'use client';

import { useState } from 'react';
import { db, id } from '@/lib/instant';
import { tx } from '@instantdb/react';

// ── Reference URL data (matched by key + comment) ──
const referenceData = [
  { comment: "Calendar import description", key: "Connect and sync your events from Apple calendar to Folderly", referenceUrl: "https://drive.google.com/open?id=1nhiEHu1WqB3c64T0DQflT3SU5wHpeG_P&usp=drive_copy" },
  { comment: "Description field label", key: "Description", referenceUrl: "https://drive.google.com/open?id=1q-4CUAqCd5ZWM9BpWey1Sqq466wBnNrY&usp=drive_copy" },
  { comment: "ID card feature description", key: "Be part of the organized club and create a personalized ID card that resonates your academic journey!", referenceUrl: "https://drive.google.com/open?id=1bg_8KlCglTxNTcKDXTCdgZxrBho7pwB3&usp=drive_copy" },
  { comment: "Default todo icon option", key: "Default to-do icon", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  { comment: "Calendar section title", key: "Calendar", referenceUrl: "https://drive.google.com/open?id=1lWlU6iYdnGNHntK93-YrayysDikFhHHj&usp=drive_copy" },
  { comment: "Generic deletion confirmation", key: "Are you sure you want to delete \"%@\"?", referenceUrl: "https://drive.google.com/open?id=1gYA_KL5_cJlmBLkZM4Km9fc1sWY5tajA&usp=drive_copy" },
  { comment: "Schedule deletion confirmation", key: "Delete Schedule?", referenceUrl: "https://drive.google.com/open?id=1cEFvf8KvIySlX596WRdcKt3s3pc1JfBg&usp=drive_copy" },
  { comment: "Calendar integration option", key: "Apple Calendar", referenceUrl: "https://drive.google.com/open?id=1bXnFh_azyPfFThjr2l4Ntjv-xPe6VhpF&usp=drive_copy" },
  { comment: "Cross-platform limitation explanation", key: "Currently, cross-platform purchase sharing (between iOS and Android) is not supported. If we implement cross-syncing in the future, you will be able to access your purchases on both platforms.", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "Birthday field label", key: "Birthday", referenceUrl: "https://drive.google.com/open?id=1I1LFe-XnxhRIj0eaypgr6fWuptxakMPf&usp=drive_copy" },
  { comment: "FAQ about plan upgrade", key: "Can I upgrade from Folderly+ to Folderly Family?", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Subtodo feature description", key: "Break down tasks into smaller, manageable steps, ensuring better organization and progress tracking, with the Subto-do feature! This feature also includes an exclusive widget, allowing you to view and manage your subto-dos right from your home screen.", referenceUrl: "https://drive.google.com/open?id=150_dccgvkHvvH-UWIlKAZ_gxf3H4thID&usp=drive_copy" },
  { comment: "Study set deletion confirmation", key: "Delete study set?", referenceUrl: "https://drive.google.com/open?id=1uM5z5wknqOxcWn8Ptrb2yE4VfQ1c1rzd&usp=drive_copy" },
  { comment: "Course field label", key: "Course", referenceUrl: "https://drive.google.com/open?id=1lWlU6iYdnGNHntK93-YrayysDikFhHHj&usp=drive_copy" },
  { comment: "Courses section title", key: "Courses", referenceUrl: "https://drive.google.com/open?id=1lWlU6iYdnGNHntK93-YrayysDikFhHHj&usp=drive_copy" },
  { comment: "Task completion count display", key: "%lld completed", referenceUrl: "https://drive.google.com/file/d/10atzle8kFb1StElLaHQnnq2seLE_220O/view?usp=drive_link" },
  { comment: "Course deletion confirmation", key: "Delete course?", referenceUrl: "https://drive.google.com/open?id=1_wa21-pJQgc-kpUFeucLK_EdbFonLsOZ&usp=drive_copy" },
  { comment: "Single course deletion warning", key: "Are you sure you want to delete this course? The course selected, including the files stored inside cannot be restored after deleting. If you synced your course details to your schedule, it will also be deleted.", referenceUrl: "https://drive.google.com/open?id=1_wa21-pJQgc-kpUFeucLK_EdbFonLsOZ&usp=drive_copy" },
  { comment: "Letter greeting prefix", key: "Dear", referenceUrl: "https://drive.google.com/open?id=1dvOPItH_PvtkBv_wkAOWUjaGHPWMcqvV&usp=drive_copy" },
  { comment: "Course-related event type", key: "Course event", referenceUrl: "https://drive.google.com/open?id=1kTKckAJCcoq0WGw4NEH9tazKOW1nZy6F&usp=drive_copy" },
  { comment: "Discord community link", key: "Discord Server", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  { comment: "Date field label", key: "Date", referenceUrl: "https://drive.google.com/open?id=1Qtao7K7lTKZCMRTYGfQsKbvBg1Jquz68&usp=drive_copy" },
  { comment: "Flashcard definition field", key: "Definition", referenceUrl: "https://drive.google.com/open?id=1jXflmrkHUhK6OWEeodlLzfGBXzjWYzh9&usp=drive_copy" },
  { comment: "All subto-dos completed percentage", key: "100%", referenceUrl: "https://drive.google.com/open?id=1SrS-zbqkFmnjMlk074V7br6qNbmEp-XY&usp=drive_copy" },
  { comment: "Study set deletion confirmation", key: "Are you sure you want to delete this study set? The study set selected cannot be restored after deleting.", referenceUrl: "https://drive.google.com/open?id=1uM5z5wknqOxcWn8Ptrb2yE4VfQ1c1rzd&usp=drive_copy" },
  { comment: "Course assignment prompt for todo", key: "Create a course to assign it to a to-do", referenceUrl: "https://drive.google.com/open?id=12e94OJkHj7wtHcgEwTPQE7iGTv7mzMVD&usp=drive_copy" },
  { comment: "Completed status label", key: "Completed", referenceUrl: "https://drive.google.com/open?id=1WsR33gdqNji7Emvq32izoo4VQIQPokmo&usp=drive_copy" },
  { comment: "Todo deletion action", key: "Delete to-do", referenceUrl: "https://drive.google.com/open?id=1gYA_KL5_cJlmBLkZM4Km9fc1sWY5tajA&usp=drive_copy" },
  { comment: "Multiple courses deletion confirmation", key: "Delete courses?", referenceUrl: "https://drive.google.com/open?id=1XUbKMLkfs-mhNAXNt17G1Ffp7rXJvX8c&usp=drive_copy" },
  { comment: "Custom color feature", key: "Custom colors", referenceUrl: "https://drive.google.com/open?id=1bXnFh_azyPfFThjr2l4Ntjv-xPe6VhpF&usp=drive_copy" },
  { comment: "Flashcard mastery progress", key: "%lld of %lld mastered", referenceUrl: "https://drive.google.com/file/d/1v_mvkiY7qCWHIWkOvSD4LXEnjZQ6_0ag/view?usp=drive_link" },
  { comment: "FAQ about cross-platform sharing", key: "Can I share my purchases across iOS and Android?", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "Custom logo option", key: "Custom logo", referenceUrl: "https://drive.google.com/open?id=19ncZrBiaoDyO6NtEbaFw_Y-QypWdBMTH&usp=drive_copy" },
  { comment: "Store feature promise", key: "And more features + updates", referenceUrl: "https://drive.google.com/open?id=1CgIRa7jDxnFP627Ai00uX5Z4bU9X8i8m&usp=drive_copy" },
  { comment: "All-day event option", key: "All day", referenceUrl: "https://drive.google.com/open?id=1DcUmz_xT5joiObUyA4xxTn6j3CwyYMir&usp=drive_copy" },
  { comment: "Color picker feature name", key: "Color Picker", referenceUrl: "https://drive.google.com/open?id=1u2QXX1T458DlHVNIBdPOJRGTbWBSUQg3&usp=drive_copy" },
  { comment: "Duration in minutes format", key: "%lld min", referenceUrl: undefined },
  { comment: "Task completion celebration", key: "All done!", referenceUrl: "https://drive.google.com/open?id=16FMuMwJCSIS3MadIDdH_vbMPFGISbHO4&usp=drive_copy" },
  { comment: "Delete action button", key: "Delete", referenceUrl: "https://drive.google.com/open?id=1uM5z5wknqOxcWn8Ptrb2yE4VfQ1c1rzd&usp=drive_copy" },
  { comment: "Multiple courses deletion warning", key: "Are you sure you want to delete all selected courses? The courses selected, including the files stored inside cannot be restored after deleting. If you synced your course details to your schedule, it will also be deleted.", referenceUrl: "https://drive.google.com/open?id=1XUbKMLkfs-mhNAXNt17G1Ffp7rXJvX8c&usp=drive_copy" },
  { comment: "Countdown feature label", key: "Countdown", referenceUrl: "https://drive.google.com/open?id=1shrSVELAxjw_Wqpf4wiqywb6aAmi1MEr&usp=drive_copy" },
  { comment: "FAQ about multi-device usage", key: "Can I use Folderly+ on multiple devices?", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "Focus mode feature", key: "App blocking", referenceUrl: "https://drive.google.com/open?id=1DBmJYbZ9bomerFfpASbzsu2KEtcBJb5t&usp=drive_copy" },
  { comment: "Schedule view title", key: "Class Schedule", referenceUrl: "https://drive.google.com/open?id=1wwLsUndXYB2tKdjT3qi2nD-kDZyZ58pS&usp=drive_copy" },
  { comment: "Course assignment prompt for event", key: "Create a course to assign it to an event", referenceUrl: "https://drive.google.com/open?id=1TiSHB1_Ax87LvyPbEO0gVKZ-UIF4jNTX&usp=drive_copy" },
  { comment: "Event deletion confirmation", key: "Delete event?", referenceUrl: "https://drive.google.com/open?id=17WuzoZe4nQ4bG9X1EEUYqj7z_jWeaf9Q&usp=drive_copy" },
  { comment: "Date of purchase (receipt)", key: "Date: %@", referenceUrl: "https://drive.google.com/open?id=1VKtT8IY9qpRPYccq7t-J_-sQH9859d2w&usp=drive_copy" },
  { comment: "Create action button", key: "Create", referenceUrl: "https://drive.google.com/open?id=1o73qkMwX2KKf9q30yrMZLQ7t5rBakhgU&usp=drive_copy" },
  { comment: "Archive action button", key: "Archive", referenceUrl: "https://drive.google.com/open?id=16i9iQF2eUkcOiMyVkmJxgS55mRH_JxS4&usp=drive_copy" },
  { comment: "Default time display", key: "00:00", referenceUrl: undefined },
  { comment: "ID card creation title", key: "Create ID Card", referenceUrl: "https://drive.google.com/open?id=1I1LFe-XnxhRIj0eaypgr6fWuptxakMPf&usp=drive_copy" },
  { comment: "Color selection label", key: "Color", referenceUrl: "https://drive.google.com/open?id=19ncZrBiaoDyO6NtEbaFw_Y-QypWdBMTH&usp=drive_copy" },
  { comment: "Single bug fix note", key: "Bug fixed:", referenceUrl: "https://drive.google.com/open?id=1fcxu_gELWK5A4t4QW8sYPe3Q5MLaP_16&usp=drive_copy" },
  { comment: "Deadline field label", key: "Deadline", referenceUrl: "https://drive.google.com/open?id=19h_nViCG3EvMvi0Se1hZXWOOF9Z1l7sz&usp=drive_copy" },
  { comment: "Event deletion confirmation", key: "Are you sure you want to delete this event? The event selected cannot be restored after deleting.", referenceUrl: "https://drive.google.com/open?id=17WuzoZe4nQ4bG9X1EEUYqj7z_jWeaf9Q&usp=drive_copy" },
  { comment: "Deselect all items action", key: "Deselect all", referenceUrl: "https://drive.google.com/open?id=15J7Jqh4z_Xs3b04N-qrGPj_9W5PMNQMY&usp=drive_copy" },
  { comment: "Multiple bugs fix note", key: "Bugs fixed:", referenceUrl: "https://drive.google.com/open?id=1fcxu_gELWK5A4t4QW8sYPe3Q5MLaP_16&usp=drive_copy" },
  { comment: "Calendar sync feature", key: "Calendar Sync", referenceUrl: "https://drive.google.com/open?id=1nhiEHu1WqB3c64T0DQflT3SU5wHpeG_P&usp=drive_copy" },
  { comment: "Calendar sync feature name", key: "Apple Calendar Sync", referenceUrl: "https://drive.google.com/open?id=1r19zgHvQrPCJCZHdBJtBauNA21y_hwCX&usp=drive_copy" },
  { comment: "Single flashcard term count", key: "%lld term", referenceUrl: "https://drive.google.com/file/d/1Oqbuoh19lls0H_92-44uq_Jy0Eh3kzRY/view?usp=drive_link" },
  { comment: "Todo completion message", key: "All tasks completed!", referenceUrl: "https://drive.google.com/open?id=1k4SJ39GwGykpxtWbLM3Aj3ilDKqDqGMe&usp=drive_copy" },
  { comment: "Archived section label", key: "Archived", referenceUrl: "https://drive.google.com/open?id=16i9iQF2eUkcOiMyVkmJxgS55mRH_JxS4&usp=drive_copy" },
  { comment: "Calendar export description", key: "Connect and sync your events from Folderly to Apple calendar", referenceUrl: "https://drive.google.com/open?id=1nhiEHu1WqB3c64T0DQflT3SU5wHpeG_P&usp=drive_copy" },
  { comment: "Danger zone section", key: "Danger", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  { comment: "Course schedule assignment toggle", key: "Assign schedules to this course", referenceUrl: "https://drive.google.com/open?id=14nwRh_-Bcs6GzvLLFyhsFmhsSAOdbQgq&usp=drive_copy" },
  { comment: "Custom option label", key: "Custom", referenceUrl: "https://drive.google.com/open?id=19h_nViCG3EvMvi0Se1hZXWOOF9Z1l7sz&usp=drive_copy" },
  { comment: "Family plan user limit", key: "6 Folderly Plus accounts", referenceUrl: undefined },
  { comment: "Store discount promotion", key: "50% OFF", referenceUrl: "https://drive.google.com/open?id=1TN-PDyiy2YkHwz806SjgIWj7hnOjo4kF&usp=drive_copy" },
  { comment: "Import calendar direction", key: "Apple Calendar ⮕ Folderly", referenceUrl: "https://drive.google.com/open?id=1nhiEHu1WqB3c64T0DQflT3SU5wHpeG_P&usp=drive_copy" },
  { comment: "Multiple flashcard terms count", key: "%lld terms", referenceUrl: "https://drive.google.com/file/d/1Oqbuoh19lls0H_92-44uq_Jy0Eh3kzRY/view?usp=drive_link" },
  { comment: "Label deletion action", key: "Delete label", referenceUrl: "https://drive.google.com/open?id=1ZDWpuT7meD12fzQ5x_66nb-7yIu_4eAd&usp=drive_copy" },
  { comment: "Schedule deletion confirmation", key: "Are you sure you want to delete this schedule? The schedule selected cannot be restored after deleting.", referenceUrl: "https://drive.google.com/open?id=1cEFvf8KvIySlX596WRdcKt3s3pc1JfBg&usp=drive_copy" },
  { comment: "Premium features unlock explanation", key: "All of these features will automatically unlock if you subscribe to Folderly+", referenceUrl: "https://drive.google.com/open?id=1g8ZopvqVd9iOkgnBJHVRxAGTxy87uA0y&usp=drive_copy" },
  { comment: "Price loading error message", key: "Cannot load price", referenceUrl: undefined },
  { comment: "Future feature indicator", key: "Coming soon!", referenceUrl: "https://drive.google.com/open?id=1DBmJYbZ9bomerFfpASbzsu2KEtcBJb5t&usp=drive_copy" },
  { comment: "Cancel action button", key: "Cancel", referenceUrl: "https://drive.google.com/open?id=1dNlqv_rOBq-pz16bDpFHEqe3B34q0NpO&usp=drive_copy" },
  { comment: "FAQ about individual purchases", key: "Can I purchase individual features instead of purchasing Folderly+?", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Learn more action", key: "Learn more", referenceUrl: "https://drive.google.com/open?id=1bXnFh_azyPfFThjr2l4Ntjv-xPe6VhpF&usp=drive_copy" },
  { comment: "About section title", key: "About", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  // ── Batch 2 ──
  { comment: "Event notification description", key: "You will be notified a day before the event", referenceUrl: "https://drive.google.com/open?id=1kTKckAJCcoq0WGw4NEH9tazKOW1nZy6F&usp=drive_copy" },
  { comment: "Week start setting", key: "Week starts on a Sunday", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  { comment: "Store navigation prompt", key: "Visit the store ⮕", referenceUrl: "https://drive.google.com/open?id=1dvOPItH_PvtkBv_wkAOWUjaGHPWMcqvV&usp=drive_copy" },
  { comment: "Calendar sync action", key: "Sync calendars", referenceUrl: "https://drive.google.com/open?id=1nhiEHu1WqB3c64T0DQflT3SU5wHpeG_P&usp=drive_copy" },
  { comment: "Feature unlock description", key: "Unlock all features", referenceUrl: "https://drive.google.com/open?id=13AyZFITBD5DwQIydwDnqa7SCwzY1H_zX&usp=drive_copy" },
  { comment: "Schedule feature marketing title", key: "Smart Schedules 🕒", referenceUrl: "https://drive.google.com/open?id=17jumWfFhFVF4AzLh8PDYI0y1A1ORf3oV&usp=drive_copy" },
  { comment: "Color picker usage instruction", key: "Use the custom color picker to adjust the ID card, folder, and schedule\u2019s color", referenceUrl: "https://drive.google.com/open?id=1u2QXX1T458DlHVNIBdPOJRGTbWBSUQg3&usp=drive_copy" },
  { comment: "Success celebration message", key: "Slaaay!", referenceUrl: "https://drive.google.com/open?id=1JcYVS6HJTA1MVdqk3lRQsZFa82vqCpNP&usp=drive_copy" },
  { comment: "* Please separate into 2 lines\nTask completion celebration ", key: "You\u2019ve accomplished all your tasks.\nSo proud of you!", referenceUrl: "https://drive.google.com/open?id=16FMuMwJCSIS3MadIDdH_vbMPFGISbHO4&usp=drive_copy" },
  { comment: "Time field label", key: "Time", referenceUrl: "https://drive.google.com/open?id=1VKtT8IY9qpRPYccq7t-J_-sQH9859d2w&usp=drive_copy" },
  { comment: "Irreversible action confirmation", key: "This cannot be undone. If you wish to proceed, type \"%@\" below.", referenceUrl: "https://drive.google.com/open?id=18ahEIYWHHm3iIoFhA37NmNlc2MxxF_Jt&usp=drive_copy" },
  { comment: "Learn more call-to-action", key: "Tell me more!", referenceUrl: "https://drive.google.com/open?id=1QsxTsiqN7hcFwDosjfGbFx6U2HDTcFui&usp=drive_copy" },
  { comment: "Todo list title", key: "To-do List", referenceUrl: "https://drive.google.com/open?id=1xlMwmkJvMMvxnWSLBFW2ToTGOX1MKDMB&usp=drive_copy" },
  { comment: "Subtask list title", key: "Subto-do List", referenceUrl: "https://drive.google.com/open?id=1YR-2D3mmgjDwjMwslPZ28V2B0m1bGnQZ&usp=drive_copy" },
  { comment: "FAQ about premium plan", key: "What is Folderly Family?", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Calendar sync description", key: "Sync your events from your Apple calendar to Folderly and events from Folderly to your Apple calendar.", referenceUrl: "https://drive.google.com/open?id=1r19zgHvQrPCJCZHdBJtBauNA21y_hwCX&usp=drive_copy" },
  { comment: "Multiple missed todos notification", key: "You have %lld missed to-dos", referenceUrl: "https://drive.google.com/open?id=1PYCSknY1zotQgZIQ4595XI5MsLVdM5me&usp=drive_copy" },
  { comment: "Custom logo upload instruction", key: "Upload a custom logo", referenceUrl: "https://drive.google.com/open?id=1Ww9tGSqxrPIauJ-a3ZKe6P3IYGq247F0&usp=drive_copy" },
  { comment: "Manual time input instruction", key: "Tap the time to enter it manually", referenceUrl: "https://drive.google.com/open?id=1Ka1zUqoT6XBmKCxmS5uWMLlwLMjk7cQG&usp=drive_copy" },
  { comment: "Store introduction message", key: "The Folderly Store is finally here! From the very beginning, we\u2019ve been dedicated to keeping Folderly ad-free and respecting your privacy by never tracking or selling your data like many other apps do. To help sustain development and continue improving the app, we warmly invite you to consider upgrading to Folderly+, where you\u2019ll unlock exclusive features designed to enhance your experience. If that\u2019s not an option for you, that\u2019s completely okay\u2014we\u2019re more than grateful to have you here. Thank you for being part of our journey! \u2661\u2e1c(\u02c3 \u1d55 \u02c2 )\u2e1d", referenceUrl: "https://drive.google.com/open?id=1dvOPItH_PvtkBv_wkAOWUjaGHPWMcqvV&usp=drive_copy" },
  { comment: "FAQ about future features", key: "What are \u201cComing Soon\u201d features?", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "FAQ about premium plan", key: "What is Folderly+?", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Birthday picker title", key: "Select Birthday", referenceUrl: "https://drive.google.com/open?id=1I1LFe-XnxhRIj0eaypgr6fWuptxakMPf&usp=drive_copy" },
  { comment: "App tagline prefix", key: "Stay Organized,", referenceUrl: "https://drive.google.com/open?id=1QsxTsiqN7hcFwDosjfGbFx6U2HDTcFui&usp=drive_copy" },
  { comment: "Todo feature description", key: "Stay organized and meet deadlines effortlessly with Folderly\u2019s intuitive to-do list feature, ensuring you stay on course and accomplish your goals with ease.", referenceUrl: "https://drive.google.com/open?id=1S_1OD7qi3vxmLypQz-n9QQPplaJGfbBo&usp=drive_copy" },
  { comment: "Inside onboarding folder (letter)", key: "Welcome to", referenceUrl: "https://drive.google.com/open?id=1ZAp8A-EjQLRwezORl1vmtiERvV-vF8se&usp=drive_copy" },
  { comment: "Today time indicator", key: "Today", referenceUrl: "https://drive.google.com/open?id=1HT9ocDg4WxPsonSvogPrOFV01nn5F1AD&usp=drive_copy" },
  { comment: "Subtasks plural label", key: "Subto-dos", referenceUrl: "https://drive.google.com/open?id=1YR-2D3mmgjDwjMwslPZ28V2B0m1bGnQZ&usp=drive_copy" },
  { comment: "TikTok social link", key: "TikTok", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  { comment: "Todo singular label", key: "To-do", referenceUrl: "https://drive.google.com/open?id=1PfUbXs3yTZkjr6wkRGPA9b8_SFbSf9cV&usp=drive_copy" },
  { comment: "Task completion celebration ", key: "You\u2019ve accomplished all your tasks. So proud of you!", referenceUrl: "https://drive.google.com/open?id=16FMuMwJCSIS3MadIDdH_vbMPFGISbHO4&usp=drive_copy" },
  { comment: "Todo deadline notification description", key: "You will be notified a day before the deadline", referenceUrl: "https://drive.google.com/open?id=19h_nViCG3EvMvi0Se1hZXWOOF9Z1l7sz&usp=drive_copy" },
  { comment: "Quantity multiplier", key: "x1", referenceUrl: "https://drive.google.com/open?id=1VKtT8IY9qpRPYccq7t-J_-sQH9859d2w&usp=drive_copy" },
  { comment: "Flashcard swap indicator", key: "Terms and definitions swapped", referenceUrl: "https://drive.google.com/open?id=19gtyEZxE28NzGQADMtpnDy3sxAUs6ZXX&usp=drive_copy" },
  { comment: "Widget themes feature", key: "Widget themes", referenceUrl: "https://drive.google.com/open?id=1DBmJYbZ9bomerFfpASbzsu2KEtcBJb5t&usp=drive_copy" },
  { comment: "Unlimited subtasks feature", key: "Unlimited subto-dos", referenceUrl: "https://drive.google.com/open?id=150_dccgvkHvvH-UWIlKAZ_gxf3H4thID&usp=drive_copy" },
  { comment: "Individual purchase explanation", key: "Yes! You can purchase specific features individually, and once bought, they are yours to keep permanently. However, if you later decide to purchase Folderly+, the cost of previously purchased features will not be deducted from the price of Folderly+.", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Multi-device usage explanation", key: "Yes! As long as you are signed into the same App Store (iOS) or Google Play Store (Android) account, you can use Folderly+ across your devices.\n\nIf your purchase does not sync automatically, tap the \"Restore Purchases\" button on the store page within the app.\n\n📌 Important: Purchases only sync within the same platform (iOS to iOS or Android to Android). Cross-platform syncing (iOS to Android) is not currently available.", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "Purchase subtotal label", key: "Subtotal", referenceUrl: "https://drive.google.com/open?id=1VKtT8IY9qpRPYccq7t-J_-sQH9859d2w&usp=drive_copy" },
  { comment: "", key: "Tap on a to-do to view more details", referenceUrl: "https://drive.google.com/open?id=1sTtyhQc6K1Gu8WvSp3zTmt51o4QdgqEw&usp=drive_copy" },
  { comment: "Coming soon disclaimer", key: "The Coming Soon section highlights features planned for future updates. However, these features are subject to change based on development priorities and user feedback.", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "Website link label", key: "Website", referenceUrl: "https://drive.google.com/open?id=1_2T-_NqBERDWc-Nt-JNCfG5Jec2G5xX9&usp=drive_copy" },
  { comment: "Year level field", key: "Year Level", referenceUrl: "https://drive.google.com/open?id=1I1LFe-XnxhRIj0eaypgr6fWuptxakMPf&usp=drive_copy" },
  { comment: "Self-care todo category", key: "Self-care", referenceUrl: "https://drive.google.com/open?id=1s7TEYBVmP3Ja5UrqfYWHJI7Dfi7UAGyu&usp=drive_copy" },
  { comment: "Study sets section title", key: "Study Sets", referenceUrl: "https://drive.google.com/open?id=1cAFh9qv2UyUdcl3UjyyNMXY5Qyzw9mNU&usp=drive_copy" },
  { comment: "Schedule notification description", key: "You will be notified 15 minutes before schedule starts", referenceUrl: "https://drive.google.com/open?id=14nwRh_-Bcs6GzvLLFyhsFmhsSAOdbQgq&usp=drive_copy" },
  { comment: "Start time field", key: "Start Time", referenceUrl: "https://drive.google.com/open?id=1o73qkMwX2KKf9q30yrMZLQ7t5rBakhgU&usp=drive_copy" },
  { comment: "Purchase confirmation message", key: "Thank you for purchasing.\nHave a folderful day!", referenceUrl: "https://drive.google.com/open?id=1VKtT8IY9qpRPYccq7t-J_-sQH9859d2w&usp=drive_copy" },
  { comment: "Free updates confirmation", key: "Yes! Any features you purchase\u2014including Folderly+ or individual add-ons\u2014will receive future updates and improvements at no additional cost.", referenceUrl: "https://drive.google.com/open?id=13594D3aZXyHTKiP-Uvx6XZJfm8osrOX5&usp=drive_copy" },
  { comment: "Multiple missed todos prompt", key: "Tap to view your missed to-dos", referenceUrl: "https://drive.google.com/open?id=1PYCSknY1zotQgZIQ4595XI5MsLVdM5me&usp=drive_copy" },
  { comment: "Settings section title", key: "Settings", referenceUrl: "https://drive.google.com/open?id=1lWlU6iYdnGNHntK93-YrayysDikFhHHj&usp=drive_copy" },
  { comment: "Release notes title", key: "What\u2019s New?", referenceUrl: "https://drive.google.com/open?id=1fcxu_gELWK5A4t4QW8sYPe3Q5MLaP_16&usp=drive_copy" },
  { comment: "Productivity status message", key: "You\u2019re 100% productive.", referenceUrl: "https://drive.google.com/open?id=1eo3qSIaZdTD46e3wMK7bqux-6c2CoRMe&usp=drive_copy" },
  { comment: "Flashcard mastery celebration", key: "You have mastered all the terms in this study set. You\u2019re definitely ready to ace that test!", referenceUrl: "https://drive.google.com/open?id=1JcYVS6HJTA1MVdqk3lRQsZFa82vqCpNP&usp=drive_copy" },
  { comment: "Color contrast explanation", key: "Text and other elements will automatically adjust based on background contrast, ensuring readability.", referenceUrl: "https://drive.google.com/open?id=1u2QXX1T458DlHVNIBdPOJRGTbWBSUQg3&usp=drive_copy" },
  { comment: "Subtask singular label", key: "Subto-do", referenceUrl: "https://drive.google.com/open?id=1YR-2D3mmgjDwjMwslPZ28V2B0m1bGnQZ&usp=drive_copy" },
  { comment: "Time display format", key: "Time: %@", referenceUrl: "https://drive.google.com/open?id=1VKtT8IY9qpRPYccq7t-J_-sQH9859d2w&usp=drive_copy" },
  { comment: "Title field label", key: "Title", referenceUrl: "https://drive.google.com/open?id=1o73qkMwX2KKf9q30yrMZLQ7t5rBakhgU&usp=drive_copy" },
  { comment: "Subtasks bundle feature", key: "Subto-dos Bundle", referenceUrl: "https://drive.google.com/open?id=1q-4CUAqCd5ZWM9BpWey1Sqq466wBnNrY&usp=drive_copy" },
  { comment: "Subtask widgets feature", key: "Subto-do widgets", referenceUrl: "https://drive.google.com/open?id=1bXnFh_azyPfFThjr2l4Ntjv-xPe6VhpF&usp=drive_copy" },
  { comment: "Flashcard term field", key: "Term", referenceUrl: "https://drive.google.com/open?id=1jXflmrkHUhK6OWEeodlLzfGBXzjWYzh9&usp=drive_copy" },
  { comment: "URL field label", key: "URL", referenceUrl: "https://drive.google.com/open?id=10_-aGitYqWaUsR4t4wML6lMiUBmjOcVm&usp=drive_copy" },
  { comment: "Study set singular label", key: "Study Set", referenceUrl: "https://drive.google.com/open?id=1cAFh9qv2UyUdcl3UjyyNMXY5Qyzw9mNU&usp=drive_copy" },
  { comment: "Family upgrade pricing explanation", key: "Yes! If you are already subscribed to Folderly+ and wish to upgrade to Folderly Family, you will only pay the price difference, which is half the cost of the Family plan.", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Family plan upgrade action", key: "Upgrade to Folderly Family", referenceUrl: "https://drive.google.com/open?id=1TN-PDyiy2YkHwz806SjgIWj7hnOjo4kF&usp=drive_copy" },
  { comment: "Productivity encouragement message", key: "You\u2019re 100% productive. Keep it up!", referenceUrl: "https://drive.google.com/open?id=1eo3qSIaZdTD46e3wMK7bqux-6c2CoRMe&usp=drive_copy" },
  { comment: "Family sharing description", key: "Share with up to 5 users with your iCloud Family.", referenceUrl: "https://drive.google.com/open?id=1TN-PDyiy2YkHwz806SjgIWj7hnOjo4kF&usp=drive_copy" },
  { comment: "Widget customization feature", key: "Widget customization", referenceUrl: "https://drive.google.com/open?id=1DBmJYbZ9bomerFfpASbzsu2KEtcBJb5t&usp=drive_copy" },
  { comment: "Specific event notification time", key: "You will be notified a day before the event at 11:59 AM", referenceUrl: "https://drive.google.com/open?id=1Qtao7K7lTKZCMRTYGfQsKbvBg1Jquz68&usp=drive_copy" },
  { comment: "FAQ about update inclusion", key: "Will my purchases include future updates?", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Start date field", key: "Start Date", referenceUrl: "https://drive.google.com/open?id=1o73qkMwX2KKf9q30yrMZLQ7t5rBakhgU&usp=drive_copy" },
  { comment: "Single missed todo notification", key: "You have a missed to-do", referenceUrl: "https://drive.google.com/open?id=1PYCSknY1zotQgZIQ4595XI5MsLVdM5me&usp=drive_copy" },
  { comment: "Single missed todo prompt", key: "Tap to view your missed to-do", referenceUrl: "https://drive.google.com/open?id=1PYCSknY1zotQgZIQ4595XI5MsLVdM5me&usp=drive_copy" },
  { comment: "FAQ about paid features", key: "Why is there a paid version?", referenceUrl: "https://drive.google.com/open?id=1mX3DBPVxklMhtH0Og9uGJf_QuYzFOM8J&usp=drive_copy" },
  { comment: "Schedule feature description", key: "Stay on track of your academic commitments with Folderly\u2019s schedule maker. Use Folderly\u2019s iPod widget to stay updated on which classes are ongoing.", referenceUrl: "https://drive.google.com/open?id=17jumWfFhFVF4AzLh8PDYI0y1A1ORf3oV&usp=drive_copy" },
  { comment: "", key: "Swipe left to access options for to-dos, links, and files", referenceUrl: "https://drive.google.com/open?id=1R2y-LWfV2doECSdPi0KwlK3Ndf7naVHb&usp=drive_copy" },
  { comment: "Premium subscription button", key: "Subscribe to Folderly+", referenceUrl: "https://drive.google.com/open?id=1PLICqeo3GzP5eaL9RdByYIeJuDHB-jdV&usp=drive_copy" },
  { comment: "To-do tutorial", key: "Tap on the to-do to reveal it\u2019s subto-dos", referenceUrl: undefined },
];

// Only entries that actually have a referenceUrl
const entriesWithUrls = referenceData.filter((e) => e.referenceUrl);

export default function SeedPage() {
  const [status, setStatus] = useState<string>('');
  const [log, setLog] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  // Query all stringKeys from the DB
  const { data: stringKeysData, isLoading } = db.useQuery({
    stringKeys: {},
  });

  const handleUpdateReferenceUrls = async () => {
    setIsRunning(true);
    setLog([]);
    setStatus('Matching stringKeys by key + comment...');

    const allStringKeys = stringKeysData?.stringKeys || [];
    const lines: string[] = [];
    const txns: any[] = [];
    let matched = 0;
    let skipped = 0;
    let notFound = 0;

    for (const entry of entriesWithUrls) {
      // Match by key AND comment for safety
      const match = allStringKeys.find(
        (sk) => sk.key === entry.key && (sk.comment || '') === (entry.comment || '')
      );

      if (match) {
        txns.push(
          tx.stringKeys[match.id].update({
            referenceUrl: entry.referenceUrl,
          })
        );
        matched++;
        lines.push(`✅ Matched: "${entry.key.slice(0, 50)}${entry.key.length > 50 ? '...' : ''}" (${entry.comment})`);
      } else {
        // Try matching by key only as fallback
        const keyOnlyMatch = allStringKeys.find((sk) => sk.key === entry.key);
        if (keyOnlyMatch) {
          txns.push(
            tx.stringKeys[keyOnlyMatch.id].update({
              referenceUrl: entry.referenceUrl,
            })
          );
          matched++;
          lines.push(`⚠️ Matched by key only: "${entry.key.slice(0, 50)}${entry.key.length > 50 ? '...' : ''}" (comment mismatch: DB="${keyOnlyMatch.comment}" vs source="${entry.comment}")`);
        } else {
          notFound++;
          lines.push(`❌ Not found: "${entry.key.slice(0, 50)}${entry.key.length > 50 ? '...' : ''}" (${entry.comment})`);
        }
      }
    }

    setLog(lines);
    setStatus(`Matched ${matched}, not found ${notFound}. ${txns.length > 0 ? 'Applying...' : 'Nothing to apply.'}`);

    if (txns.length > 0) {
      try {
        await db.transact(txns);
        setStatus(`Done! Updated ${matched} stringKeys with referenceUrl. ${notFound} not found in DB.`);
      } catch (err: any) {
        setStatus(`Error during transact: ${err.message}`);
        console.error(err);
      }
    }

    setIsRunning(false);
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'monospace', maxWidth: '900px' }}>
      <h1 style={{ marginBottom: '0.5rem' }}>Seed: Update StringKeys Reference URLs</h1>
      <p style={{ color: '#666', marginBottom: '1rem' }}>
        {isLoading
          ? 'Loading stringKeys from DB...'
          : `${stringKeysData?.stringKeys?.length ?? 0} stringKeys in DB. ${entriesWithUrls.length} entries with referenceUrls to apply.`}
      </p>
      <p style={{ fontWeight: 'bold', marginBottom: '1rem' }}>{status}</p>
      <button
        onClick={handleUpdateReferenceUrls}
        disabled={isRunning || isLoading}
        style={{
          padding: '0.75rem 1.5rem',
          fontSize: '1rem',
          cursor: isRunning || isLoading ? 'not-allowed' : 'pointer',
          background: isRunning || isLoading ? '#ccc' : '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          marginBottom: '1rem',
        }}
      >
        {isRunning ? 'Updating...' : 'Update Reference URLs'}
      </button>

      {log.length > 0 && (
        <div
          style={{
            background: '#f5f5f5',
            padding: '1rem',
            borderRadius: '0.5rem',
            maxHeight: '500px',
            overflow: 'auto',
            fontSize: '0.8rem',
            lineHeight: '1.6',
          }}
        >
          {log.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
}
