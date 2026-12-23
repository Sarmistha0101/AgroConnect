import { useEffect, useState, useCallback } from 'react'
import {
  getAdminUsers,
  getAdminUserById,
  updateAdminUserRole
} from '../services/adminUsersService'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)

  const [roleDrafts, setRoleDrafts] = useState({})
  const [updatingUserId, setUpdatingUserId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [detailsLoading, setDetailsLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const availableRoles = [
    { value: 'Farmer', label: 'Farmer' },
    { value: 'Buyer', label: 'Buyer' },
    { value: 'AgriculturalExpert', label: 'Agricultural Expert' },
    { value: 'Admin', label: 'Admin' }
  ]

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminUsers(search, role)

      setUsers(data)

      const drafts = {}

      data.forEach((user) => {
        drafts[user.id] = user.roles?.[0] || ''
      })

      setRoleDrafts(drafts)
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

  const handleRoleChange = (value) => {
    setRole(value)
  }

  const handleRoleSelection = (userId, newRole) => {
    setRoleDrafts((previous) => ({
      ...previous,
      [userId]: newRole
    }))

    setError('')
    setSuccess('')
  }

  const handleUpdateRole = async (user) => {
    const newRole = roleDrafts[user.id]

    if (!newRole) {
      setError('Please select a role.')
      return
    }

    if (user.roles?.length === 1 && user.roles[0] === newRole) {
      setError('This user already has the selected role.')
      return
    }

    try {
      setUpdatingUserId(user.id)
      setError('')
      setSuccess('')

      const response = await updateAdminUserRole(
        user.id,
        newRole
      )

      setSuccess(
        response.message || 'User role updated successfully.'
      )

      // Refresh the user list.
      await fetchUsers()

      // Refresh details if this user is currently selected.
      if (selectedUser?.id === user.id) {
        const updatedUser = await getAdminUserById(user.id)
        setSelectedUser(updatedUser)
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update user role. Please try again.'
      )
    } finally {
      setUpdatingUserId(null)
    }
  }

  const handleViewDetails = async (id) => {
    try {
      setDetailsLoading(true)
      setError('')
      setSuccess('')

      const data = await getAdminUserById(id)
      setSelectedUser(data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load user details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleClearFilters = () => {
    setSearch('')
    setRole('')
    setError('')
    setSuccess('')
  }

  return (
    <div className="admin-users-page">

      {/* Search and Role Filters */}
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

      {/* Success Message */}
      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Users Table */}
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
                <th>Current Role</th>
                <th>Change Role</th>
                <th>Registered Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="7">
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
                      <select
                        value={roleDrafts[user.id] || ''}
                        onChange={(e) =>
                          handleRoleSelection(
                            user.id,
                            e.target.value
                          )
                        }
                        disabled={updatingUserId === user.id}
                      >
                        {availableRoles.map((item) => (
                          <option
                            key={item.value}
                            value={item.value}
                          >
                            {item.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="admin-view-button"
                        disabled={updatingUserId === user.id}
                        onClick={() => handleUpdateRole(user)}
                      >
                        {updatingUserId === user.id
                          ? 'Updating...'
                          : 'Update Role'}
                      </button>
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
                        type="button"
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

      {/* User Details */}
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
              type="button"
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