import { createExpense, filterExpenses, sumExpenses } from './ledger.js';

const expenses = [
  { title: 'Ticket', amount: 48 },
  { title: 'Lunch', amount: 165 },
  { title: 'Subscription', amount: 299 },
];

function render() {
  const query = document.querySelector('#search').value;
  const visible = filterExpenses(expenses, query);
  const list = document.querySelector('#expenses');
  list.replaceChildren();
  for (const expense of visible) {
    const item = document.createElement('li');
    item.textContent = `${expense.title}: ${expense.amount} UAH`;
    list.append(item);
  }
  document.querySelector('#total').textContent = `${sumExpenses(visible)} UAH`;
}

document.querySelector('#search').addEventListener('input', render);
document.querySelector('#expense-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const message = document.querySelector('#message');
  try {
    expenses.push(createExpense(
      document.querySelector('#title').value,
      document.querySelector('#amount').value,
    ));
    message.textContent = '';
    event.currentTarget.reset();
    render();
  } catch (error) {
    message.textContent = error.message;
  }
});
render();
