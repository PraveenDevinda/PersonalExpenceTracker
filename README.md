# Lab 08 – Personal Expense Tracker

## Overview

In this lab session, we developed a Personal Expense Tracker mobile application using React Native, Expo, TypeScript, and SQLite. The application allows users to manage their daily expenses and track their spending.

## Features Implemented

- **Add Expenses:** Users can add expenses by entering a title, amount, and category.
- **View Expenses:** Display all saved expenses with their titles, amounts, categories, and dates.
- **Category Selection:** Expenses can be categorized into Food, Transport, Bills, and Other.
- **Search Expenses:** Users can search for expenses by their titles.
- **Filter Expenses:** Filter expenses according to their categories.
- **Update Expenses:** Users can select an expense card to edit its details.
- **Delete Expenses:** Users can delete unwanted expenses.
- **Total Calculation:** Automatically calculate the total spending based on the selected category and search results.

## Database Implementation

We used SQLite to store expense records locally on the device.

The database contains an `expenses` table with the following fields:

- `id` – Unique ID for each expense.
- `title` – Expense description.
- `amount` – Expense amount.
- `category` – Expense category.
- `date` – Date of the expense.

We also implemented database validations to prevent invalid expense records, such as empty titles, non-positive amounts, and invalid categories.

## Project Structure

```text
PersonalExpenceTracker/
└── src/
    ├── app/
    │   ├── _layout.tsx
    │   └── index.tsx
    └── db/
        └── database.ts
```

## Technologies Used

- React Native
- Expo
- TypeScript
- SQLite
- Visual Studio Code

## Conclusion

Through this lab session, we learned how to integrate an SQLite database into a React Native application. We also practised performing CRUD operations (Create, Read, Update, and Delete), implementing search and filtering functionality, handling user input validations, and designing a user-friendly mobile application interface.