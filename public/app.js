document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const list = document.getElementById('todo-list');

    // Hent TODOs fra server (MySQL via backend)
    fetch('/api/todos')
        .then(res => res.json())
        .then(todos => {
            todos.forEach(addTodoToDOM);
        });

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const title = input.value.trim();
        if (!title) return;
        // Send til backend (MySQL via backend)
        fetch('/api/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        })
        .then(res => res.json())
        .then(todo => {
            addTodoToDOM(todo);
            input.value = '';
        });
    });

    function addTodoToDOM(todo) {
        const li = document.createElement('li');
        // Lag en checkbox for completed
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !!todo.completed;
        checkbox.className = 'completed-checkbox';
        checkbox.onclick = (e) => {
            e.stopPropagation();
            fetch(`/api/todos/${todo.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: checkbox.checked })
            })
            .then(res => res.json())
            .then(updated => {
                todo.completed = checkbox.checked;
                li.classList.toggle('completed', todo.completed);
            });
        };
        li.appendChild(checkbox);
        // Oppgavetekst
        const span = document.createElement('span');
        span.textContent = todo.title;
        li.appendChild(span);
        if (todo.completed) li.classList.add('completed');
        // Slett-knapp
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Slett';
        delBtn.className = 'delete-btn';
        delBtn.onclick = () => {
            fetch(`/api/todos/${todo.id}`, { method: 'DELETE' })
                .then(() => li.remove());
        };
        li.appendChild(delBtn);
        list.appendChild(li);
    }
});
