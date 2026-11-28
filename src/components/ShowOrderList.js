import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import CreateOrder from './CreateOrder';
import ChecklistAnswer from './ChecklistAnswer';
import ViewAnswers from './ViewAnswers';

function ShowOrderList({ token }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAnswerModal, setShowAnswerModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('https://procurement-i48n.onrender.com/api/orders/getorder', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setOrders(data.data);
        } else {
          setError(data.message || 'Failed to fetch orders');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  const handleEdit = (order) => {
    setEditingOrder(order);
    setEditTitle(order.title);
    setEditDescription(order.description);
    setEditStatus(order.status);
    setShowEditModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      const response = await fetch(`https://procurement-i48n.onrender.com/api/orders/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        setOrders(orders.filter(order => order.id !== id));
        alert('Order deleted successfully');
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to delete order');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`https://procurement-i48n.onrender.com/api/orders/${editingOrder.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          status: editStatus,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setOrders(orders.map(order => order.id === editingOrder.id ? { ...order, title: editTitle, description: editDescription, status: editStatus } : order));
        setShowEditModal(false);
        alert('Order updated successfully');
      } else {
        setError(data.message || 'Failed to update order');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleAnswerChecklist = (orderId) => {
    setSelectedOrderId(orderId);
    setShowAnswerModal(true);
  };

  const handleCloseAnswerModal = () => {
    setShowAnswerModal(false);
    setSelectedOrderId(null);
  };

  const handleViewAnswers = (orderId) => {
    setSelectedOrderId(orderId);
    setShowViewModal(true);
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setSelectedOrderId(null);
  };

  if (loading) return <div className="w-full mt-2 px-4" style={{ fontFamily: 'serif' }}>Loading...</div>;

  return (
    <div className="w-full mt-2 px-4" style={{ fontFamily: 'serif' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Order List</h2>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>Create Order</button>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ overflowX: 'auto' }}>
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Created At</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.title}</td>
                <td>{order.description}</td>
                <td>{order.status}</td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button
                    className="btn btn-sm me-2"
                    onClick={() => handleEdit(order)}
                    style={{ minWidth: '60px', backgroundColor: 'rgb(140, 200, 200)', color: 'white', border: 'none' }}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm me-2"
                    onClick={() => handleAnswerChecklist(order.id)}
                    style={{ minWidth: '60px', backgroundColor: 'rgb(140, 200, 200)', color: 'white', border: 'none' }}
                  >
                    Answer
                  </button>
                  <button
                    className="btn btn-sm me-2"
                    onClick={() => handleViewAnswers(order.id)}
                    style={{ minWidth: '80px', backgroundColor: 'rgb(140, 200, 200)', color: 'white', border: 'none' }}
                  >
                    View Answer
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => handleDelete(order.id)}
                    style={{ minWidth: '60px', backgroundColor: 'rgb(140, 200, 200)', color: 'white', border: 'none' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingOrder && (
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Edit Order</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {/* <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Description</label>
              <input
                type="text"
                className="form-control"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div> */}
            <div className="mb-3">
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
              >
                <option value="CREATED">CREATED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleUpdate}>
                  Update
                </Button>
              </div>
            </div>
          </Modal.Footer>
        </Modal>
      )}

      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Order</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CreateOrder token={token} onClose={() => setShowCreateModal(false)} />
        </Modal.Body>
      </Modal>

      <Modal show={showAnswerModal} onHide={handleCloseAnswerModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Answer Checklist</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrderId && <ChecklistAnswer orderId={selectedOrderId} token={token} onClose={handleCloseAnswerModal} />}
        </Modal.Body>
      </Modal>

      <Modal show={showViewModal} onHide={handleCloseViewModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>View Answers</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrderId && <ViewAnswers orderId={selectedOrderId} token={token} onClose={handleCloseViewModal} />}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default ShowOrderList;
