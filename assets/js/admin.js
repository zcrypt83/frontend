const api = async (url, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
        window.location.href = '../auth/login.html';
    }

    return response;
};

const Dashboard = () => {
    const [stats, setStats] = React.useState({
        totalBooks: 0,
        availableBooks: 0,
        registeredUsers: 0,
        activeLoans: 0,
        overdueLoans: 0
    });

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [booksRes, usersRes, loansRes] = await Promise.all([
                    api('http://localhost:5000/api/books'),
                    api('http://localhost:5000/api/users'),
                    api('http://localhost:5000/api/loans')
                ]);

                const books = await booksRes.json();
                const users = await usersRes.json();
                const loans = await loansRes.json();

                const totalBooks = books.length;
                const availableBooks = books.reduce((sum, book) => sum + book.stock, 0);
                const registeredUsers = users.length;
                const activeLoans = loans.filter(loan => !loan.return_date).length;
                const overdueLoans = loans.filter(loan => !loan.return_date && new Date(loan.due_date) < new Date()).length;

                setStats({ totalBooks, availableBooks, registeredUsers, activeLoans, overdueLoans });
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="dashboard-stats">
            <div className="stat-card">
                <h3>Total de Libros</h3>
                <p>{stats.totalBooks}</p>
            </div>
            <div className="stat-card">
                <h3>Libros Disponibles</h3>
                <p>{stats.availableBooks}</p>
            </div>
            <div className="stat-card">
                <h3>Usuarios Registrados</h3>
                <p>{stats.registeredUsers}</p>
            </div>
            <div className="stat-card">
                <h3>Préstamos Activos</h3>
                <p>{stats.activeLoans}</p>
            </div>
            <div className="stat-card">
                <h3>Préstamos Vencidos</h3>
                <p>{stats.overdueLoans}</p>
            </div>
        </div>
    );
};

const Books = () => {
    const [books, setBooks] = React.useState([]);
    const [form, setForm] = React.useState({ title: '', author: '', isbn: '', stock: '' });
    const [editingId, setEditingId] = React.useState(null);

    const fetchBooks = async () => {
        try {
            const res = await api('http://localhost:5000/api/books');
            const data = await res.json();
            setBooks(data);
        } catch (error) {
            console.error('Error fetching books:', error);
        }
    };

    React.useEffect(() => {
        fetchBooks();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `http://localhost:5000/api/books/${editingId}` : 'http://localhost:5000/api/books';
        const method = editingId ? 'PUT' : 'POST';

        try {
            const res = await api(url, {
                method,
                body: JSON.stringify(form)
            });
            if (res.ok) {
                fetchBooks();
                setForm({ title: '', author: '', isbn: '', stock: '' });
                setEditingId(null);
            }
        } catch (error) {
            console.error('Error saving book:', error);
        }
    };

    const handleEdit = (book) => {
        setForm(book);
        setEditingId(book.id);
    };

    const handleDelete = async (id) => {
        try {
            const res = await api(`http://localhost:5000/api/books/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchBooks();
            }
        } catch (error) {
            console.error('Error deleting book:', error);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="Title" required />
                <input type="text" name="author" value={form.author} onChange={handleChange} placeholder="Author" required />
                <input type="text" name="isbn" value={form.isbn} onChange={handleChange} placeholder="ISBN" required />
                <input type="number" name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" required />
                <button type="submit">{editingId ? 'Update' : 'Create'}</button>
            </form>
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Author</th>
                        <th>ISBN</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {books.map(book => (
                        <tr key={book.id}>
                            <td>{book.title}</td>
                            <td>{book.author}</td>
                            <td>{book.isbn}</td>
                            <td>{book.stock}</td>
                            <td>
                                <button onClick={() => handleEdit(book)}>Edit</button>
                                <button onClick={() => handleDelete(book.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const Users = () => {
    const [users, setUsers] = React.useState([]);
    const [form, setForm] = React.useState({ name: '', email: '', password: '', role: 'user' });
    const [editingId, setEditingId] = React.useState(null);

    const fetchUsers = async () => {
        try {
            const res = await api('http://localhost:5000/api/users');
            const data = await res.json();
            setUsers(data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    React.useEffect(() => {
        fetchUsers();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `http://localhost:5000/api/users/${editingId}` : 'http://localhost:5000/api/users';
        const method = editingId ? 'PUT' : 'POST';

        try {
            const res = await api(url, {
                method,
                body: JSON.stringify(form)
            });
            if (res.ok) {
                fetchUsers();
                setForm({ name: '', email: '', password: '', role: 'user' });
                setEditingId(null);
            }
        } catch (error) {
            console.error('Error saving user:', error);
        }
    };

    const handleEdit = (user) => {
        setForm(user);
        setEditingId(user.id);
    };

    const handleDelete = async (id) => {
        try {
            const res = await api(`http://localhost:5000/api/users/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchUsers();
            }
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Name" required />
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email" required />
                <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Password" />
                <select name="role" value={form.role} onChange={handleChange}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
                <button type="submit">{editingId ? 'Update' : 'Create'}</button>
            </form>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                            <td>
                                <button onClick={() => handleEdit(user)}>Edit</button>
                                <button onClick={() => handleDelete(user.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


const Loans = () => {
    const [loans, setLoans] = React.useState([]);

    const fetchLoans = async () => {
        try {
            const res = await api('http://localhost:5000/api/loans');
            const data = await res.json();
            setLoans(data);
        } catch (error) {
            console.error('Error fetching loans:', error);
        }
    };

    React.useEffect(() => {
        fetchLoans();
    }, []);

    const handleReturn = async (id) => {
        try {
            const res = await api(`http://localhost:5000/api/loans/${id}/return`, { method: 'PUT' });
            if (res.ok) {
                fetchLoans();
            }
        } catch (error) {
            console.error('Error returning loan:', error);
        }
    };

    const getStatus = (loan) => {
        if (loan.return_date) {
            return <span className="status-returned">Returned</span>;
        }
        if (new Date(loan.due_date) < new Date()) {
            return <span className="status-overdue">Overdue</span>;
        }
        return <span className="status-active">Active</span>;
    };

    return (
        <table>
            <thead>
                <tr>
                    <th>Book Title</th>
                    <th>User Name</th>
                    <th>Loan Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {loans.map(loan => (
                    <tr key={loan.id}>
                        <td>{loan.book_title}</td>
                        <td>{loan.user_name}</td>
                        <td>{new Date(loan.loan_date).toLocaleDateString()}</td>
                        <td>{new Date(loan.due_date).toLocaleDateString()}</td>
                        <td>{loan.return_date ? new Date(loan.return_date).toLocaleDateString() : 'N/A'}</td>
                        <td>{getStatus(loan)}</td>
                        <td>
                            {!loan.return_date && (
                                <button onClick={() => handleReturn(loan.id)}>Mark as Returned</button>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};


const App = () => {
    if (window.location.pathname.includes('dashboard.html')) {
        return <Dashboard />;
    } else if (window.location.pathname.includes('books.html')) {
        return <Books />;
    } else if (window.location.pathname.includes('users.html')) {
        return <Users />;
    } else if (window.location.pathname.includes('loans.html')) {
        return <Loans />;
    }
    return <Dashboard />;
};

const getRootId = () => {
    if (window.location.pathname.includes('dashboard.html')) return 'dashboard-root';
    if (window.location.pathname.includes('books.html')) return 'books-root';
    if (window.location.pathname.includes('users.html')) return 'users-root';
    if (window.location.pathname.includes('loans.html')) return 'loans-root';
    return 'dashboard-root';
}

ReactDOM.render(<App />, document.getElementById(getRootId()));

document.getElementById('logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = '../auth/login.html';
});
