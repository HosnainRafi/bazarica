"use client";
import { useEffect, useState } from "react";
import axios from "axios";

import { 
  Trash2, 
  Users, 
  Search, 
  Shield, 
  User, 
  Store, 
  Crown,
  Mail,
  Edit2,
  CheckCircle2,
  Eye,
  Calendar,
  Phone,
  MapPin,
  IdCard
} from "lucide-react";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/auth/register");
      setUsers(res.data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  // Update role
  const handleRoleChange = async (id, newRole) => {
  try {
    await axios.patch("/api/auth/register", {
      id,
      role: newRole,
    });

    toast.success(`Role updated to ${newRole}`);
    fetchUsers();
  } catch (err) {
    toast.error("Failed to update role");
  }
};

  // Delete user
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete("/api/auth/register", { data: { id } });
      toast.success("User deleted");
      fetchUsers();
    } catch (err) {
      toast.error("Failed to delete user");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);
  

  const handleView = (user) => {
  setSelectedUser(user);
  setIsViewOpen(true);
};

const handleEdit = (user) => {
  setSelectedUser(user);
  setEditForm(user);
  setIsEditOpen(true);
};


const handleInputChange = (e) => {
  const { name, value } = e.target;
  setEditForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};


const handleUpdateUser = async () => {
  try {
    await axios.patch("/api/auth/user/update", {
      id: selectedUser._id,   // ✅ MUST for admin
      ...editForm,
    });

    toast.success("User updated");
    setIsEditOpen(false);
    fetchUsers();
  } catch (err) {
    toast.error("Update failed");
  }
};
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterRole === "all" || user.role === filterRole;
    return matchesSearch && matchesFilter;
  });

  const roleCounts = {
    all: users.length,
    user: users.filter(u => u.role === "user").length,
    seller: users.filter(u => u.role === "seller").length,
    admin: users.filter(u => u.role === "admin").length,
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case "admin": return Crown;
      case "seller": return Store;
      default: return User;
    }
  };

  const getRoleColor = (role) => {
    switch(role) {
      case "admin": return "bg-purple-100 text-purple-700 border-purple-200";
      case "seller": return "bg-orange-100 text-orange-700 border-orange-200";
      default: return "bg-blue-100 text-blue-700 border-blue-200";
    }
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-br froM-red-50 to-white">
        <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xl font-semibold text-gray-700">Loading users...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-linear-to-br from-red-50 via-white to-white py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-linear-to-br from-red-400 to-red-500 flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
              <p className="text-gray-600">Manage user roles and permissions</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{roleCounts.all}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Regular Users</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{roleCounts.user}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Sellers</p>
                <p className="text-3xl font-bold text-orange-600 mt-1">{roleCounts.seller}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                <Store className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Admins</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">{roleCounts.admin}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                <Crown className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative ">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 " />
              <Input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-10 rounded-full border-gray-300 focus:border-red-500 focus:ring-red-500"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              {["all", "user", "seller", "admin"].map((role) => (
                <button
                  key={role}
                  onClick={() => setFilterRole(role)}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    filterRole === role
                      ? "bg-red-500 text-white shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Users Table */}
        {filteredUsers.length === 0 ? (
          <div className="bg-white rounded-full shadow-lg border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Users Found</h3>
            <p className="text-gray-600">
              {searchQuery || filterRole !== "all" 
                ? "Try adjusting your search or filters" 
                : "There are no users in the system"}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="h-2 bg-linear-to-r from-red-500/70 to-red-500"></div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">User</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Role</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((user) => {
                    const RoleIcon = getRoleIcon(user.role);
                    return (
                      <tr key={user._id} className="hover:bg-orange-50 transition-colors">
                        {/* User */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-linear-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-bold">
                              {user.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{user.name || "Unnamed User"}</p>
                              <p className="text-sm text-gray-500">ID: {user._id.slice(-8)}</p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900">{user.email}</span>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-full border ${getRoleColor(user.role)}`}>
                            <RoleIcon className="w-4 h-4" />
                            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">

 
 
  <div className="relative">
  {/* Role Button */}
  <button
    onClick={() =>
      setRoleDropdownOpen(
        roleDropdownOpen === user._id ? null : user._id
      )
    }
    className="p-2.5 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100"
  >
    <CheckCircle2 className="w-4 h-4" />
  </button>

  {/* Dropdown */}
  {roleDropdownOpen === user._id && (
    <div className="absolute right-0 mt-2 w-32 bg-white border rounded-lg shadow-lg z-50">
      {["user", "seller", "admin"].map((role) => (
        <button
          key={role}
          onClick={() => {
            handleRoleChange(user._id, role);
            setRoleDropdownOpen(null);
          }}
          className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
        >
          {role}
        </button>
      ))}
    </div>
  )}
</div>

  {/* View */}
  <button
    onClick={() => handleView(user)}
    className="p-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
    title="View User"
  >
    <Eye className="w-4 h-4" />
  </button>

  {/* Edit */}
  <button
    onClick={() => handleEdit(user)}
    className="p-2.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
    title="Edit User"
  >
    <Edit2 className="w-4 h-4" />
  </button>

  {/* Delete */}
  <button
    onClick={() => handleDelete(user._id)}
    className="p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
    title="Delete User"
  >
    <Trash2 className="w-4 h-4" />
  </button>

</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <p className="text-sm text-gray-600 text-center">
                Showing <span className="font-semibold text-gray-900">{filteredUsers.length}</span> of{" "}
                <span className="font-semibold text-gray-900">{users.length}</span> users
              </p>
            </div>
          </div>
        )}
      </div>

{/* View model */}
      {isViewOpen && selectedUser && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl border border-gray-100">
      <div className="bg-linear-to-r from-red-500 to-red-400 px-6 py-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-2xl font-bold">
            {selectedUser.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{selectedUser.name || "Unnamed User"}</h2>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white text-red-500">
                {selectedUser.role || "user"}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20">
                {selectedUser.status || "active"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-gray-100 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h3>
          <ProfileRow icon={<User className="w-4 h-4 text-gray-400" />} label="Full Name" value={selectedUser.name} />
          <ProfileRow icon={<Mail className="w-4 h-4 text-gray-400" />} label="Email" value={selectedUser.email} />
          <ProfileRow icon={<Phone className="w-4 h-4 text-gray-400" />} label="Phone" value={selectedUser.phone} />
          <ProfileRow icon={<IdCard className="w-4 h-4 text-gray-400" />} label="User ID" value={selectedUser._id} />
        </div>

        <div className="rounded-2xl border border-gray-100 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Details</h3>
          <ProfileRow
            icon={<Calendar className="w-4 h-4 text-gray-400" />}
            label="Joined"
            value={selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : "Not available"}
          />
          <ProfileRow
            icon={<MapPin className="w-4 h-4 text-gray-400" />}
            label="Location"
            value={[selectedUser.location, selectedUser.city_name, selectedUser.zone_name, selectedUser.area_name]
              .filter(Boolean)
              .join(", ") || "Not provided"}
          />
          <ProfileRow
            icon={selectedUser.role === "seller" ? <Store className="w-4 h-4 text-gray-400" /> : <Shield className="w-4 h-4 text-gray-400" />}
            label={selectedUser.role === "seller" ? "Store ID" : "Role"}
            value={selectedUser.role === "seller" ? selectedUser.storeId : selectedUser.role}
          />
          <ProfileRow
            icon={<User className="w-4 h-4 text-gray-400" />}
            label="Gender"
            value={selectedUser.gender}
          />
        </div>
      </div>

      <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => {
            setIsViewOpen(false);
            handleEdit(selectedUser);
          }}
          className="px-4 py-2.5 bg-green-500 text-white rounded-lg w-full font-semibold"
        >
          Edit User
        </button>
        <button
          onClick={() => setIsViewOpen(false)}
          className="px-4 py-2.5 bg-gray-200 text-gray-800 rounded-lg w-full font-semibold"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}


{/* edit model */}
     {isEditOpen && selectedUser && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-xl w-full max-w-md max-h-[80vh] overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Edit User</h2>

      {Object.entries(editForm).map(([key, value]) => {
        if (key === "_id" || key === "createdAt") return null;

        return (
          <div key={key} className="mb-3">
            <label className="block text-sm font-medium capitalize mb-1">
              {key}
            </label>
            <input
              name={key}
              value={value || ""}
              onChange={handleInputChange}
              className="w-full border p-2 rounded"
            />
          </div>
        );
      })}

      <button
        onClick={handleUpdateUser}
        className="px-4 py-2 bg-green-500 text-white rounded-lg w-full"
      >
        Update
      </button>

      <button
        onClick={() => setIsEditOpen(false)}
        className="mt-2 px-4 py-2 bg-gray-400 text-white rounded-lg w-full"
      >
        Cancel
      </button>
    </div>
  </div>
)}
    </div>
  );
}

function ProfileRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b last:border-b-0 border-gray-100">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-xs font-medium text-gray-500">{label}</p>
        <p className="text-sm font-semibold text-gray-900 break-all">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}