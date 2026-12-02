(() => {
    const form = document.querySelector("#employee-form");
    const list = document.querySelector("#employee-list");
    const count = document.querySelector("#employee-count");
    const notice = document.querySelector("#notice");
    const listStatus = document.querySelector("#list-status");
    const footerDot = document.querySelector(".footer-dot");
    const submitButton = document.querySelector("#submit-button");
    const refreshButton = document.querySelector("#refresh-button");

    const setNotice = (message, isError = false) => {
        notice.textContent = message;
        notice.classList.toggle("error", isError);
        notice.hidden = !message;
    };

    const initialsFor = (name) =>
        name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("");

    const renderEmployees = (employees) => {
        count.textContent = `${employees.length} ${employees.length === 1 ? "person" : "people"}`;
        list.replaceChildren();

        if (employees.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.className = "empty-cell";
            const title = document.createElement("span");
            title.className = "empty-state";
            title.textContent = "Your directory is ready";
            const detail = document.createElement("span");
            detail.textContent = "Add your first employee using the form.";
            cell.append(title, detail);
            row.append(cell);
            list.append(row);
            return;
        }

        employees.forEach((employee) => {
            const row = document.createElement("tr");
            const nameCell = document.createElement("td");
            nameCell.className = "employee-cell";
            const avatar = document.createElement("span");
            avatar.className = "avatar";
            avatar.setAttribute("aria-hidden", "true");
            avatar.textContent = initialsFor(employee.name);
            const name = document.createElement("span");
            name.textContent = employee.name;
            nameCell.append(avatar, name);

            const idCell = document.createElement("td");
            idCell.className = "employee-id";
            idCell.textContent = `#${employee.id}`;
            const ageCell = document.createElement("td");
            ageCell.textContent = employee.age;
            const designationCell = document.createElement("td");
            designationCell.textContent = employee.designation;
            const salaryCell = document.createElement("td");
            salaryCell.className = "salary";
            salaryCell.textContent = new Intl.NumberFormat(undefined, {
                maximumFractionDigits: 2,
            }).format(employee.salary);
            row.append(nameCell, idCell, ageCell, designationCell, salaryCell);
            list.append(row);
        });
    };

    const loadEmployees = async () => {
        listStatus.textContent = "Loading employee records";
        footerDot.classList.remove("error");
        try {
            const response = await fetch("/employees/", {
                headers: { Accept: "application/json" },
            });
            if (!response.ok) {
                throw new Error(`Unable to load employees (HTTP ${response.status}).`);
            }
            const employees = await response.json();
            if (!Array.isArray(employees)) {
                throw new Error("The employee service returned an unexpected response.");
            }
            renderEmployees(employees);
            listStatus.textContent = "Directory is up to date";
        } catch (error) {
            list.replaceChildren();
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.className = "loading-cell";
            cell.textContent = error.message || "Unable to load employee records.";
            row.append(cell);
            list.append(row);
            listStatus.textContent = "Couldn't connect to employee records";
            footerDot.classList.add("error");
        }
    };

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        setNotice("");
        const values = new FormData(form);
        const employee = {
            id: Number(values.get("id")),
            name: values.get("name").trim(),
            age: Number(values.get("age")),
            salary: Number(values.get("salary")),
            designation: values.get("designation").trim(),
        };

        if (!Number.isInteger(employee.id) || !Number.isInteger(employee.age)) {
            setNotice("Employee ID and age must be whole numbers.", true);
            return;
        }

        submitButton.disabled = true;
        submitButton.querySelector("span:first-child").textContent = "Adding employee…";
        try {
            const response = await fetch("/employees/", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(employee),
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error(payload.error || "An employee with this ID already exists.");
                }
                const details = Object.entries(payload)
                    .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`)
                    .join(" ");
                throw new Error(details || `Unable to add employee (HTTP ${response.status}).`);
            }

            form.reset();
            setNotice(`${payload.name} was added to the directory.`);
            await loadEmployees();
        } catch (error) {
            setNotice(error.message || "Unable to add employee. Please try again.", true);
        } finally {
            submitButton.disabled = false;
            submitButton.querySelector("span:first-child").textContent = "Add to directory";
        }
    });

    refreshButton.addEventListener("click", loadEmployees);
    loadEmployees();
})();
