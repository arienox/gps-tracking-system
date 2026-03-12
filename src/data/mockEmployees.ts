export interface Employee {
    id: string;
    name: string;
    role: 'field_rep' | 'manager';
    team: string;
}

export const currentEmployee: Employee = {
    id: 'emp_001',
    name: 'Aryan Raj',
    role: 'field_rep',
    team: 'North Zone',
};
