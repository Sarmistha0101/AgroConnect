import { useEffect, useState, useCallback } from 'react'
//import { useEffect, useState } from 'react'
import {
  getAdminUsers,
  getAdminUserById
} from '../services/adminUsersService'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchUsers = useCallback(async () => {
  try {
    setLoading(true)
    setError('')

    const data = await getAdminUsers(search, role)
    setUsers(data)
  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Unable to load users. Please try again.'
    )
  } finally {
    setLoading(false)
  }
}, [search, role])

useEffect(() => {
  fetchUsers()
}, [fetchUsers])

  const handleSearch = (event) => {
    event.preventDefault()
    fetchUsers()
  }

  const handleRoleChange = async (value) => {
    setRole(value)

    try {
      setLoading(true)
      setError('')

      const data = await getAdminUsers(search, value)
      setUsers(data)
    } catch (err) {
      setError('Unable to filter users.')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = async (id) => {
    try {
      setDetailsLoading(true)
      setError('')

      const data = await getAdminUserById(id)
      setSelectedUser(data)
    } catch (err) {
      setError('Unable to load user details.')
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleClearFilters = async () => {
    setSearch('')
    setRole('')

    try {
      setLoading(true)
      setError('')

      const data = await getAdminUsers('', '')
      setUsers(data)
    } catch (err) {
      setError('Unable to load users.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-users-page">

      <form
        className="admin-users-filters"
        onSubmit={handleSearch}
      >
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="Farmer">Farmer</option>
          <option value="Buyer">Buyer</option>
          <option value="AgriculturalExpert">
            Agricultural Expert
          </option>
          <option value="Admin">Admin</option>
        </select>

        <button type="submit">
          Search
        </button>

        <button
          type="button"
          className="admin-clear-button"
          onClick={handleClearFilters}
        >
          Clear
        </button>
      </form>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {loading ? (
        <p className="admin-users-message">
          Loading users...
        </p>
      ) : (
        <div className="admin-users-table-container">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Roles</th>
                <th>Registered Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.fullName}</td>
                    <td>{user.email || '-'}</td>
                    <td>{user.phoneNumber || '-'}</td>

                    <td>
                      {user.roles?.join(', ') || '-'}
                    </td>

                    <td>
                      {user.createdAt
                        ? new Date(
                            user.createdAt
                          ).toLocaleDateString()
                        : '-'}
                    </td>

                    <td>
                      <button
                        className="admin-view-button"
                        onClick={() =>
                          handleViewDetails(user.id)
                        }
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {detailsLoading && (
        <p className="admin-users-message">
          Loading user details...
        </p>
      )}

      {selectedUser && (
        <div className="admin-user-details">
          <div className="admin-user-details-heading">
            <h2>User Details</h2>

            <button
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>
          </div>

          <p>
            <strong>Name:</strong> {selectedUser.fullName}
          </p>

          <p>
            <strong>Email:</strong> {selectedUser.email || '-'}
          </p>

          <p>
            <strong>Phone:</strong> {selectedUser.phoneNumber || '-'}
          </p>

          <p>
            <strong>Address:</strong> {selectedUser.address || '-'}
          </p>

          <p>
            <strong>Roles:</strong>{' '}
            {selectedUser.roles?.join(', ') || '-'}
          </p>

          <p>
            <strong>Registered:</strong>{' '}
            {selectedUser.createdAt
              ? new Date(
                  selectedUser.createdAt
                ).toLocaleString()
              : '-'}
          </p>
        </div>
      )}

    </div>
  )
}

export default AdminUsers
