
import { useState, useEffect } from "react";
import {
  LayoutDashboard, Ticket, Users, BarChart3, Settings,
  Search, Bell, Plus, Clock, CheckCircle2, AlertCircle,
  MoreHorizontal, ArrowUpRight, X, Menu
} from "lucide-react";
import "./App.css";

const API_URL = "https://ai-support-ticket-api.onrender.com";

function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [newTicket, setNewTicket] = useState({
    customer: "",
    email: "",
    issue: "",
    priority: "Medium"
  });

  // Fetch tickets from backend
  useEffect(() => {
    fetch(`${API_URL}/tickets`)
      .then(response => {
        if (!response.ok) {
          throw new Error("Failed to fetch tickets");
        }
        return response.json();
      })
      .then(data => {
        setTickets(data.map(ticket => ({
          ...ticket,
          customer: ticket.customer_name,
          email: ticket.email || "Not provided",
          priority: ticket.priority || "Medium",
          date: ticket.date || "Recently created"
        })));
      })
      .catch(error => {
        console.error("Error fetching tickets:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Ticket counts
  const openCount = tickets.filter(
    ticket => ticket.status === "Open"
  ).length;

  const progressCount = tickets.filter(
    ticket => ticket.status === "In Progress"
  ).length;

  const resolvedCount = tickets.filter(
    ticket => ticket.status === "Resolved"
  ).length;

  // Search and filter
  const filteredTickets = tickets.filter(ticket => {
    const matchesFilter =
      filter === "All" || ticket.status === filter;

    const matchesSearch =
      (ticket.customer || "").toLowerCase().includes(search.toLowerCase()) ||
      (ticket.issue || "").toLowerCase().includes(search.toLowerCase()) ||
      String(ticket.id).includes(search);

    return matchesFilter && matchesSearch;
  });

  // Create ticket
  async function createTicket(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer_name: newTicket.customer,
          issue: newTicket.issue,
          description: newTicket.issue
        })
      });

      if (!response.ok) {
        throw new Error("Unable to create ticket");
      }

      const data = await response.json();

      const ticket = {
        ...data,
        customer: data.customer_name,
        email: newTicket.email,
        priority: newTicket.priority,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric"
        })
      };

      setTickets(previous => [ticket, ...previous]);
      setNewTicket({
        customer: "",
        email: "",
        issue: "",
        priority: "Medium"
      });
      setShowModal(false);

    } catch (error) {
      console.error("Create ticket error:", error);
      alert("Could not create ticket. Please check the backend connection.");
    }
  }

  // Update ticket status
  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API_URL}/tickets/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        throw new Error("Unable to update ticket");
      }

      setTickets(previous =>
        previous.map(ticket =>
          ticket.id === id ? { ...ticket, status } : ticket
        )
      );

    } catch (error) {
      console.error("Update status error:", error);
      alert("Could not update ticket status.");
    }
  }

  return (
    <div className="app-shell">

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Ticket size={22} /></div>
          <span>Resolve<span className="brand-dot">.</span></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          <button className="nav-item active">
            <LayoutDashboard size={19} /> Dashboard
          </button>
          <button className="nav-item">
            <Ticket size={19} /> All tickets
            <span className="nav-count">{tickets.length}</span>
          </button>
          <button className="nav-item"><Users size={19} /> Customers</button>
          <button className="nav-item"><BarChart3 size={19} /> Analytics</button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item"><Settings size={19} /> Settings</button>
          <div className="profile">
            <div className="avatar">A</div>
            <div className="profile-info">
              <strong>Administrator</strong>
              <span>Support team</span>
            </div>
            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Dashboard</strong>
          </div>

          <div className="topbar-right">
            <span className="today-label">Saturday, December 5</span>
            <button className="icon-button notification"><Bell size={19} /><i /></button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="content">

          <section className="welcome-row">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h1>Good evening, Admin <span>✦</span></h1>
              <p className="subtitle">
                Here's what's happening with your support tickets today.
              </p>
            </div>

            <button className="primary-button" onClick={() => setShowModal(true)}>
              <Plus size={18} /> Create ticket
            </button>
          </section>

          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total tickets</span>
                <div className="stat-icon purple"><Ticket size={19} /></div>
              </div>
              <div className="stat-number">{tickets.length}</div>
              <div className="stat-foot">
                <span className="trend"><ArrowUpRight size={15} /> Live count</span>
                <span>All tickets</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Open tickets</span>
                <div className="stat-icon orange"><AlertCircle size={19} /></div>
              </div>
              <div className="stat-number">{openCount}</div>
              <div className="stat-foot">
                <span className="stat-note">Needs attention</span>
                <span>Open</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>In progress</span>
                <div className="stat-icon blue"><Clock size={19} /></div>
              </div>
              <div className="stat-number">{progressCount}</div>
              <div className="stat-foot">
                <span className="stat-note">Being handled</span>
                <span>Active</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Resolved</span>
                <div className="stat-icon green"><CheckCircle2 size={19} /></div>
              </div>
              <div className="stat-number">{resolvedCount}</div>
              <div className="stat-foot">
                <span className="trend">Completed</span>
                <span>Resolved</span>
              </div>
            </div>

          </section>

          <section className="tickets-panel">

            <div className="panel-heading">
              <div>
                <h2>Recent tickets</h2>
                <p>Manage and track your customer support requests.</p>
              </div>
              <button className="secondary-button" onClick={() => setFilter("All")}>
                View all tickets <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="table-controls">
              <div className="search-box">
                <Search size={18} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search tickets, customers..."
                />
              </div>

              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="filter-select"
              >
                <option value="All">All statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="table-scroll">
              <table className="ticket-table">
                <thead>
                  <tr>
                    <th>TICKET</th>
                    <th>CUSTOMER</th>
                    <th>ISSUE</th>
                    <th>PRIORITY</th>
                    <th>STATUS</th>
                    <th>CREATED</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTickets.map(ticket => (
                    <tr key={ticket.id}>
                      <td className="ticket-id">#{ticket.id}</td>

                      <td>
                        <div className="customer-cell">
                          <div className="customer-avatar">
                            {(ticket.customer || "?").charAt(0)}
                          </div>
                          <div>
                            <strong>{ticket.customer}</strong>
                            <span>{ticket.email}</span>
                          </div>
                        </div>
                      </td>

                      <td className="issue-cell">{ticket.issue}</td>

                      <td>
                        <span className={`priority ${(ticket.priority || "Medium").toLowerCase()}`}>
                          {ticket.priority || "Medium"}
                        </span>
                      </td>

                      <td>
                        <select
                          className={`status-select ${ticket.status.toLowerCase().replace(" ", "-")}`}
                          value={ticket.status}
                          onChange={e => updateStatus(ticket.id, e.target.value)}
                        >
                          <option>Open</option>
                          <option>In Progress</option>
                          <option>Resolved</option>
                        </select>
                      </td>

                      <td className="date-cell">{ticket.date}</td>
                    </tr>
                  ))}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        {loading ? "Loading tickets..." : "No tickets found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              Showing <strong>{filteredTickets.length}</strong> of{" "}
              <strong>{tickets.length}</strong> tickets
            </div>

          </section>

          <footer className="page-footer">
            © 2026 Resolve. Support operations made simpler.
          </footer>

        </div>
      </main>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="ticket-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-heading">
              <div>
                <h2>Create a ticket</h2>
                <p>Add a new customer support request.</p>
              </div>
              <button className="close-button" onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={createTicket}>

              <label>
                Customer name
                <input
                  required
                  value={newTicket.customer}
                  onChange={e => setNewTicket({ ...newTicket, customer: e.target.value })}
                  placeholder="Enter customer name"
                />
              </label>

              <label>
                Email address
                <input
                  required
                  type="email"
                  value={newTicket.email}
                  onChange={e => setNewTicket({ ...newTicket, email: e.target.value })}
                  placeholder="customer@example.com"
                />
              </label>

              <label>
                Issue description
                <input
                  required
                  value={newTicket.issue}
                  onChange={e => setNewTicket({ ...newTicket, issue: e.target.value })}
                  placeholder="Briefly describe the issue"
                />
              </label>

              <label>
                Priority
                <select
                  value={newTicket.priority}
                  onChange={e => setNewTicket({ ...newTicket, priority: e.target.value })}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  <Plus size={17} /> Create ticket
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
