const form = document.querySelector('form');
const list = document.querySelector('tbody');
const count = document.querySelector('.number-of-students');
const statusMessage = form.querySelector('[role=status]');
const today = new Date();
const year = today.getFullYear();
const month = today.getMonth() + 1;
const day = today.getDate();
const { birthMonth, birthDay, birthYear } = form.elements;
const monthNames = new Intl.DateTimeFormat('en-US', { month: 'long' });
for (let m = 1; m <= 12; m++) {
    birthMonth.add(new Option(monthNames.format(new Date(2000, m - 1, 1)), m));
}
for (let y = year; y >= 1900; y--) {
    birthYear.add(new Option(y, y));
}

function updateDays() {
    // Allow February 29 until the user chooses a year.
    const y = Number(birthYear.value) || 2000;
    const m = Number(birthMonth.value);
    const lastDay = m ? new Date(y, m, 0).getDate() : 31;
    const previous = birthDay.value;
    birthDay.options.length = 1;
    for (let d = 1; d <= lastDay; d++) {
        birthDay.add(new Option(d, d));
    }
    birthDay.value = Number(previous) <= lastDay ? previous : '';
}

birthMonth.addEventListener('change', updateDays);
birthYear.addEventListener('change', updateDays);
updateDays();

function setBirthDate(dob) {
    const [y, m, d] = dob.split('-').map(Number);
    birthYear.value = y;
    birthMonth.value = m;
    updateDays();
    birthDay.value = d;
}

const formatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

const students = [
    ['Maya Thompson', '2008-06-14', 'Female'],
    ['Ethan Williams', '2009-02-23', 'Male'],
    ['Sofia Martinez', '2007-11-08', 'Female'],
    ['Noah Anderson', '2008-03-19', 'Male'],
    ['Liam Chen', '2007-12-04', 'Male'],
    ['Isabella Brown', '2008-01-31', 'Female'],
    ['Oliver Davis', '2009-03-23', 'Male'],
    ['Emma Wilson', '2008-07-11', 'Female'],
    ['James Kim', '2007-10-15', 'Male'],
    ['Grace Lee', '2009-05-21', 'Female'],
    ['Leo Scott', '2008-12-02', 'Male'],
    ['Harper Hall', '2008-10-11', 'Female'],
    ['Lucas Patel', '2009-04-13', 'Male'],
    ['Amelia Stone', '2007-08-12', 'Female'],
    ['Chloe King', '2009-03-16', 'Female'],
    ['Oscar Green', '2007-01-25', 'Male'],
    ['Mia Lopez', '2008-09-02', 'Female'],
    ['Elijah Adams', '2009-11-11', 'Male'],
    ['Ella Garcia', '2007-12-20', 'Female'],
    ['Kai Brooks', '2008-05-03', 'Male'],
    ['Zoe Clark', '2009-08-30', 'Female'],
    ['Henry Nguyen', '2008-07-19', 'Male'],
    ['Lily Park', '2007-04-18', 'Female'],
    ['Daniel Wright', '2008-02-09', 'Male'],
    ['Aria James', '2009-10-26', 'Female']
];

let nextId = 1001;
let editing = null;
const header = document.querySelector('.student-form-header');
const submit = form.querySelector('.btn-submit');
const cancel = form.querySelector('.cancel-edit');
const originalHeader = header.innerHTML;
const originalButton = submit.innerHTML;

function finishEditing() {
    editing = null;
    form.reset();
    updateDays();
    cancel.hidden = true;
    header.innerHTML = originalHeader;
    submit.innerHTML = originalButton;
    statusMessage.hidden = true;
}
cancel.addEventListener('click', finishEditing);

function editStudent(row, name, dob, gender) {
    editing = row;
    header.querySelector('.eyebrows').textContent = row.dataset.id;
    header.querySelector('h2').textContent = 'Edit student';
    header.querySelector('p').textContent = 'Update the student’s details below.';
    submit.textContent = 'Save changes';
    cancel.hidden = false;
    statusMessage.hidden = true;
    form.elements.name.value = name;
    setBirthDate(dob);
    form.elements.gender.value = gender;
    form.elements.name.focus();
}

const deleteDialog = document.querySelector('#delete-dialog');
let pendingRow = null;

function deleteStudent(row, name) {
    pendingRow = row;
    // Original lookup relied on the initials in the table.
    // deleteDialog.querySelector('.avatar').textContent = row.querySelector('.avatar').textContent;
    const parts = name.split(/\s+/);
    deleteDialog.querySelector('.avatar').textContent =
        (parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '')).toUpperCase();
    deleteDialog.querySelector('strong').textContent = name;
    deleteDialog.querySelector('small').textContent = row.dataset.id;
    deleteDialog.showModal();
}

function keepStudent() {
    pendingRow = null;
    deleteDialog.close();
}

deleteDialog.querySelector('[autofocus]').addEventListener('click', keepStudent);
deleteDialog.addEventListener('cancel', () => { pendingRow = null; });
deleteDialog.addEventListener('click', event => {
    if (event.target === deleteDialog) keepStudent();
});

document.querySelector('#confirm-delete').addEventListener('click', () => {
    if (!pendingRow || !deleteDialog.open) return;
    const row = pendingRow;
    pendingRow = null;
    deleteDialog.close();
    if (editing === row) finishEditing();
    row.remove();
    count.textContent = list.rows.length;
    if (statusMessage.classList.contains('success')) statusMessage.hidden = true;
});

function addRow(details, position = -1) {
    const row = list.insertRow(position);
    row.dataset.id = 'STU-' + nextId++;
    renderRow(row, details);
    count.textContent = list.rows.length;
}

function renderRow(row, [name, dob, gender]) {
    row.replaceChildren();
    const [y, m, d] = dob.split('-').map(Number);
    const birthdayPending = month < m || (month === m && day < d);
    const age = year - y - Number(birthdayPending);

    const student = document.createElement('div');
    student.className = 'student-name';
    /* Original student list initials
    const avatar = document.createElement('span');
    avatar.className = 'avatar';
    avatar.setAttribute('aria-hidden', 'true');
    const parts = name.split(/\s+/);
    avatar.textContent = (parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '')).toUpperCase();
    student.append(avatar, name);
    */
    student.textContent = name;
    row.insertCell().append(student);

    const id = document.createElement('span');
    id.className = 'student-id';
    id.textContent = row.dataset.id;
    row.insertCell().append(id);
    row.insertCell().textContent = formatter.format(new Date(dob + 'T00:00:00'));
    row.insertCell().textContent = age;
    row.insertCell().textContent = gender;
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    row.insertCell().append(actions);
    for (const action of ['Edit', 'Delete']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = action.toLowerCase();
        button.title = action + ' ' + name;
        button.setAttribute('aria-label', button.title);
        button.addEventListener('click', () => {
            if (action === 'Edit') editStudent(row, name, dob, gender);
            else deleteStudent(row, name);
        });
        button.append(document.getElementById(button.className + '-icon').content.cloneNode(true));
        actions.append(button);
    }
}

students.forEach(student => addRow(student));
form.addEventListener('input', () => {
    statusMessage.hidden = true;
});

form.addEventListener('submit', event => {
    statusMessage.hidden = false;
    event.preventDefault();
    const { name, gender } = form.elements;
    const missingDate = [birthMonth, birthDay, birthYear].find(field => !field.value);
    const fullName = name.value.trim();
    statusMessage.classList.remove('success');
    if (!fullName || missingDate || !gender.value) {
        statusMessage.textContent = 'Please complete all fields.';
        (!fullName ? name : (missingDate || gender)).focus();
        return;
    }
    const dob = [birthYear, birthMonth, birthDay].map(field => field.value.padStart(2, '0')).join('-');
    if (new Date(dob + 'T00:00:00') > today) {
        statusMessage.textContent = 'Enter a valid date on or before today.';
        birthYear.focus();
        return;
    }
    const details = [fullName, dob, gender.value];
    if (editing) {
        renderRow(editing, details);
        finishEditing();
        statusMessage.textContent = 'Student updated successfully.';
    } else {
        addRow(details, 0);
        list.closest('.table-container').scrollTo(0, 0);
        form.reset();
        updateDays();
        statusMessage.textContent = 'Student added successfully.';
    }
    statusMessage.hidden = false;
    statusMessage.classList.add('success');
});
