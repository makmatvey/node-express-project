const fs = require("fs");
const path = require("path");
const { getAllTeachers } = require("../teachers/teachers");
const { getAllStudents } = require("../students/students");

const usersFile = path.join(__dirname, "users.json");
const users = [];

function createUser(index = Math.max(0, ...users.map((item) => item.id))) {
  const teachers = getAllTeachers();
  const students = getAllStudents();
  const total = teachers.length + students.length;
  if (total === 0) return null;
  const profileIndex = index % total;
  if (profileIndex < teachers.length) {
    const teacher = teachers[profileIndex];
    return {
      id: index + 1,
      login: "user" + (index + 1),
      fullName: teacher.fullName,
      role: "teacher",
      teacherId: teacher.id,
    };
  }
  const student = students[profileIndex - teachers.length];
  return {
    id: index + 1,
    login: "user" + (index + 1),
    fullName: student.fullName,
    role: "student",
    studentId: student.id,
  };
}

function generateUsers(count = 65) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error("Количество должно быть целым неотрицательным числом");
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const item = createUser(i);
    if (!item) break;
    result.push(item);
  }
  return result;
}

function saveUsers() {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), "utf8");
}

function loadUsers() {
  if (fs.existsSync(usersFile)) {
    const content = fs.readFileSync(usersFile, "utf8").trim();
    if (content !== "") {
      const data = JSON.parse(content);
      if (!Array.isArray(data)) {
        throw new Error("В файле должен быть массив");
      }
      users.length = 0;
      for (const item of data) {
        users.push(item);
      }
      return getAllUsers();
    }
  }

  const data = generateUsers();
  users.length = 0;
  for (const item of data) {
    users.push(item);
  }
  saveUsers();
  return getAllUsers();
}

function getAllUsers() {
  return users.map((item) => ({ ...item }));
}

function getUserById(id) {
  const item = users.find((item) => item.id === Number(id));
  if (!item) return null;
  return { ...item };
}

function addUser(data) {
  const item = {
    id: Math.max(0, ...users.map((item) => item.id)) + 1,
    login: data.login,
    fullName: data.fullName,
    role: data.role,
  };
  if (data.studentId !== undefined) {
    item.studentId = data.studentId;
  }
  if (data.teacherId !== undefined) {
    item.teacherId = data.teacherId;
  }

  users.push(item);
  saveUsers();
  return { ...item };
}

function updateUser(id, data) {
  const index = users.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  users[index] = {
    ...users[index],
    ...data,
    id: users[index].id,
  };

  saveUsers();
  return { ...users[index] };
}

function deleteUser(id) {
  const index = users.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;

  const item = users.splice(index, 1)[0];
  saveUsers();
  return { ...item };
}

function getSortedUsers(field = "id", order = "asc", limit) {
  const result = getAllUsers().sort((a, b) => {
    let comparison;
    if (typeof a[field] === "number" && typeof b[field] === "number") {
      comparison = a[field] - b[field];
    } else {
      comparison = String(a[field] || "").localeCompare(
        String(b[field] || ""),
        "ru",
      );
    }
    if (order === "desc") return -comparison;
    return comparison;
  });

  if (limit !== undefined && limit !== "") {
    return result.slice(0, Number(limit));
  }
  return result;
}

function searchUsers(filters = {}) {
  let result = getSortedUsers(filters.sortBy, filters.order);

  if (filters.id !== undefined && filters.id !== "") {
    result = result.filter((item) => item.id === Number(filters.id));
  }

  if (filters.login !== undefined && filters.login !== "") {
    result = result.filter((item) => item.login === filters.login);
  }

  if (filters.fullName !== undefined && filters.fullName !== "") {
    result = result.filter((item) => item.fullName === filters.fullName);
  }

  if (filters.role !== undefined && filters.role !== "") {
    result = result.filter((item) => item.role === filters.role);
  }

  if (filters.studentId !== undefined && filters.studentId !== "") {
    result = result.filter(
      (item) => item.studentId === Number(filters.studentId),
    );
  }

  if (filters.teacherId !== undefined && filters.teacherId !== "") {
    result = result.filter(
      (item) => item.teacherId === Number(filters.teacherId),
    );
  }

  if (filters.q) {
    const query = filters.q.toLowerCase();
    result = result.filter(
      (item) =>
        String(item.login || "")
          .toLowerCase()
          .includes(query) ||
        String(item.fullName || "")
          .toLowerCase()
          .includes(query),
    );
  }

  if (filters.limit !== undefined && filters.limit !== "") {
    return result.slice(0, Number(filters.limit));
  }
  return result;
}

loadUsers();

module.exports = {
  users,
  usersFile,
  createUser,
  generateUsers,
  saveUsers,
  loadUsers,
  getAllUsers,
  getUserById,
  addUser,
  updateUser,
  deleteUser,
  getSortedUsers,
  searchUsers,
};
