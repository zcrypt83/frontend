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
        borrowed: 0,
        returned: 0,
        overdue: 0
    });

    React.useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api('http://localhost:5000/api/loans/myloans');
                const loans = await res.json();

                const borrowed = loans.filter(loan => !loan.return_date).length;
                const returned = loans.filter(loan => loan.return_date).length;
                const overdue = loans.filter(loan => !loan.return_date && new Date(loan.due_date) < new Date()).length;

                setStats({ borrowed, returned, overdue });
            } catch (error) {
                console.error('Error fetching stats:', error);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="dashboard-stats">
            <div className="stat-card">
                <h3>Libros Prestados</h3>
                <p>{stats.borrowed}</p>
            </div>
            <div className="stat-card">
                <h3>Libros Devueltos</h3>
                <p>{stats.returned}</p>
            </div>
            <div className="stat-card">
                <h3>Préstamos Vencidos</h3>
                <p>{stats.overdue}</p>
            </div>
        </div>
    );
};

const Catalog = () => {
    const [books, setBooks] = React.useState([]);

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

    const handleBorrow = async (bookId) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) {
                alert('Please login to borrow books.');
                return;
            }

            const res = await api('http://localhost:5000/api/loans', {
                method: 'POST',
                body: JSON.stringify({ book_id: bookId, user_id: user.id })
            });

            if (res.ok) {
                alert('Book borrowed successfully!');
                fetchBooks(); // Refresh book list to show updated stock
            } else {
                const error = await res.json();
                alert(`Error: ${error.error}`);
            }
        } catch (error) {
            console.error('Error borrowing book:', error);
        }
    };

    return (
        <table>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>ISBN</th>
                    <th>Available Stock</th>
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
                            {book.stock > 0 && (
                                <button onClick={() => handleBorrow(book.id)}>Borrow</button>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

const MyLoans = () => {
    const [loans, setLoans] = React.useState([]);

    const fetchLoans = async () => {
        try {
            const res = await api('http://localhost:5000/api/loans/myloans');
            const data = await res.json();
            setLoans(data);
        } catch (error) {
            console.error('Error fetching loans:', error);
        }
    };

    React.useEffect(() => {
        fetchLoans();
    }, []);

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
                    <th>Loan Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                {loans.map(loan => (
                    <tr key={loan.id}>
                        <td>{loan.book_title}</td>
                        <td>{new Date(loan.loan_date).toLocaleDateString()}</td>
                        <td>{new Date(loan.due_date).toLocaleDateString()}</td>
                        <td>{loan.return_date ? new Date(loan.return_date).toLocaleDateString() : 'N/A'}</td>
                        <td>{getStatus(loan)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

const App = () => {
    if (window.location.pathname.includes('dashboard.html')) {
        return <Dashboard />;
    } else if (window.location.pathname.includes('catalog.html')) {
        return <Catalog />;
    } else if (window.location.pathname.includes('myloans.html')) {
        return <MyLoans />;
    }
    return <Dashboard />;
};

const getRootId = () => {
    if (window.location.pathname.includes('dashboard.html')) return 'dashboard-root';
    if (window.location.pathname.includes('catalog.html')) return 'catalog-root';
    if (window.location.pathname.includes('myloans.html')) return 'myloans-root';
    return 'dashboard-root';
}

ReactDOM.render(<App />, document.getElementById(getRootId()));

document.getElementById('logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '../auth/login.html';
});
