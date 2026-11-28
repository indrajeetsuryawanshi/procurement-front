import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import Checklist from './Checklist';

function ShowChecklist({ token }) {
  const [checklists, setChecklists] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const fetchChecklists = async () => {
      try {
        const response = await fetch('https://procurement-i48n.onrender.com/api/checklists', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (response.ok) {
          setChecklists(data.data);
        } else {
          setError(data.message || 'Failed to fetch checklists');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };
    fetchChecklists();
  }, [token]);

  const handleViewDetails = (checklist) => {
    setSelectedChecklist(checklist);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedChecklist(null);
  };

  const handleShowCreateModal = () => {
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
  };

  if (loading) return <div className="container mt-5" style={{ fontFamily: 'serif' }}>Loading...</div>;

  return (
    <div className="container mt-5" style={{ fontFamily: 'serif' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>All Checklists</h2>
        <button className="btn btn-primary" onClick={handleShowCreateModal}>Create Checklist</button>
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {checklists.length === 0 ? (
        <p>No checklists found.</p>
      ) : (
        <div className="row">
          {checklists.map((checklist) => (
            <div key={checklist._id} className="col-md-6 mb-4">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">{checklist.name}</h5>
                  <p className="card-text">Questions: {checklist.questions.length}</p>
                  <p className="card-text">Created: {new Date(checklist.createdAt).toLocaleDateString()}</p>
                  <button className="btn btn-primary" onClick={() => handleViewDetails(checklist)}>View Details</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedChecklist && (
        <Modal show={showModal} onHide={handleCloseModal} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>{selectedChecklist.name}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <h5>Questions:</h5>
            <ul>
              {selectedChecklist.questions.map((q, index) => (
                <li key={index}>
                  <strong>{q.label}</strong> ({q.type}) - Required: {q.required ? 'Yes' : 'No'}
                  {q.options && q.options.length > 0 && (
                    <div>Options: {q.options.join(', ')}</div>
                  )}
                  {q.type === 'IMAGE' && <div>Multiple: {q.multiple ? 'Yes' : 'No'}</div>}
                </li>
              ))}
            </ul>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      <Modal show={showCreateModal} onHide={handleCloseCreateModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Checklist</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Checklist token={token} onClose={handleCloseCreateModal} />
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default ShowChecklist;
