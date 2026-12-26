import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getUsersRequest, updateUserRoleRequest, toggleUserStatusRequest } from '../../api/userApi';
import Loader from '../../components/Loader';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = () => {
    getUsersRequest({ limit: 50 })
      .then(({ data }) => setUsers(data.data.users))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const handleRoleChange = async (id, role) => {
    try {
      await updateUserRoleRequest(id, role);
      toast.success('Role updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update role');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleUserStatusRequest(id);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Users</h1>

      <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-white">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td className="specline">{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    className="select select-bordered select-xs"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                  <span className={`badge badge-sm ${u.isActive ? 'badge-success' : 'badge-error'}`}>
                    {u.isActive ? 'Active' : 'Deactivated'}
                  </span>
                </td>
                <td>
                  <button onClick={() => handleToggleStatus(u._id)} className="btn btn-ghost btn-xs">
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
