import { useEffect, useState } from "react";
import API_URL from "../services/api";

function Students() {
    const [students, setStudents] = useState([]);
    const [userId, setUserId] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [message, setMessage] = useState("");

        async function fetchStudents() {
        try {
            const response = await fetch(`${API_URL}/students`);
            if (!response.ok) throw new Error("Unable to retrieve students");
            const data = await response.json();
            setStudents(data);
        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        fetchStudents();
    }, []);

        async function handleSubmit(e) {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/students`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: userId, first_name: firstName, last_name: lastName, phone, address })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Unable to create student");

            setMessage(data.message || "Student created successfully");
            setUserId("");
            setFirstName("");
            setLastName("");
            setPhone("");
            setAddress("");
            await fetchStudents();
        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <div>
            <h2>Students</h2>
            <form onSubmit={handleSubmit}>
                <label>User ID:</label>
                <input type="number" value={userId} onChange={(e) => setUserId(e.target.value)} />
                <label>First Name:</label>
                <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                <label>Last Name:</label>
                <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
                <label>Phone:</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                <label>Address:</label>
                <input value={address} onChange={(e) => setAddress(e.target.value)}/>
                <button type="submit">Add Student</button>
            </form>

            <p>{message}</p>

            <h3>Student information</h3>
            <ul>
                {students.map(student => (
                    <li key={student.student_id}>{student.first_name} - {student.last_name} - {student.phone} - {student.address}</li>
                ))}
            </ul>
        </div>
    );
}

export default Students;