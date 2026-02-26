export interface Employee {
  id: string;
  name: string;
  squad: string;
  batch?: 'B1' | 'B2';
  isAdmin: boolean;
}

const admin: Employee = {
  id: 'E001',
  name: 'Arjun Mehta',
  squad: 'Admin',
  isAdmin: true,
};

/* B1 — Squads 1-5, 40 employees (E002-E041), 8 per squad */

const b1Data: [string, string][] = [
  // Squad 1  (E002-E009)
  ['Kavita Reddy', 'Squad 1'],
  ['Sanjay Pillai', 'Squad 1'],
  ['Neha Kulkarni', 'Squad 1'],
  ['Rohan Desai', 'Squad 1'],
  ['Ravi Kumar', 'Squad 1'],
  ['Sneha Iyer', 'Squad 1'],
  ['Karan Patel', 'Squad 1'],
  ['Priya Nair', 'Squad 1'],
  // Squad 2  (E010-E017)
  ['Anil Sharma', 'Squad 2'],
  ['Deepa Rao', 'Squad 2'],
  ['Vikram Singh', 'Squad 2'],
  ['Meera Joshi', 'Squad 2'],
  ['Rahul Gupta', 'Squad 2'],
  ['Ananya Das', 'Squad 2'],
  ['Pooja Menon', 'Squad 2'],
  ['Amit Verma', 'Squad 2'],
  // Squad 3  (E018-E025)
  ['Divya Nambiar', 'Squad 3'],
  ['Suresh Patil', 'Squad 3'],
  ['Lakshmi Bhat', 'Squad 3'],
  ['Manoj Tiwari', 'Squad 3'],
  ['Swati Agarwal', 'Squad 3'],
  ['Rajesh Kaur', 'Squad 3'],
  ['Isha Saxena', 'Squad 3'],
  ['Vivek Choudhury', 'Squad 3'],
  // Squad 4  (E026-E033)
  ['Nitin Jha', 'Squad 4'],
  ['Pallavi Mishra', 'Squad 4'],
  ['Gaurav Bansal', 'Squad 4'],
  ['Shruti Pandey', 'Squad 4'],
  ['Ajay Thakur', 'Squad 4'],
  ['Rekha Sinha', 'Squad 4'],
  ['Tarun Malhotra', 'Squad 4'],
  ['Sunita Devi', 'Squad 4'],
  // Squad 5  (E034-E041)
  ['Mohit Khanna', 'Squad 5'],
  ['Geeta Prasad', 'Squad 5'],
  ['Ashok Chauhan', 'Squad 5'],
  ['Nandini Hegde', 'Squad 5'],
  ['Siddharth Lal', 'Squad 5'],
  ['Bhavna Seth', 'Squad 5'],
  ['Pankaj Goel', 'Squad 5'],
  ['Uma Shankar', 'Squad 5'],
];

/* B2 — Squads 6-10, 40 employees (E042-E081), 8 per squad */

const b2Data: [string, string][] = [
  // Squad 6  (E042-E049)
  ['Dinesh Kapoor', 'Squad 6'],
  ['Aarti Bhagat', 'Squad 6'],
  ['Ramesh Dubey', 'Squad 6'],
  ['Komal Trivedi', 'Squad 6'],
  ['Varun Ahuja', 'Squad 6'],
  ['Jyoti Saini', 'Squad 6'],
  ['Prakash Yadav', 'Squad 6'],
  ['Shilpa Chopra', 'Squad 6'],
  // Squad 7  (E050-E057)
  ['Hemant Bose', 'Squad 7'],
  ['Ritika Malhotra', 'Squad 7'],
  ['Naveen Rao', 'Squad 7'],
  ['Shalini Gupta', 'Squad 7'],
  ['Tushar Deshmukh', 'Squad 7'],
  ['Madhuri Shah', 'Squad 7'],
  ['Akash Jain', 'Squad 7'],
  ['Kavya Srinivasan', 'Squad 7'],
  // Squad 8  (E058-E065)
  ['Harish Nair', 'Squad 8'],
  ['Manisha Pandey', 'Squad 8'],
  ['Sandeep Khanna', 'Squad 8'],
  ['Prerna Aggarwal', 'Squad 8'],
  ['Rajiv Menon', 'Squad 8'],
  ['Usha Kapoor', 'Squad 8'],
  ['Girish Patil', 'Squad 8'],
  ['Nirmala Deshpande', 'Squad 8'],
  // Squad 9  (E066-E073)
  ['Yogesh Sharma', 'Squad 9'],
  ['Anita Kulkarni', 'Squad 9'],
  ['Vishal Thakur', 'Squad 9'],
  ['Sarita Joshi', 'Squad 9'],
  ['Rakesh Bansal', 'Squad 9'],
  ['Deepika Iyer', 'Squad 9'],
  ['Sunil Mehta', 'Squad 9'],
  ['Preeti Saxena', 'Squad 9'],
  // Squad 10  (E074-E081)
  ['Arun Choudhury', 'Squad 10'],
  ['Radha Pillai', 'Squad 10'],
  ['Mukesh Tiwari', 'Squad 10'],
  ['Suman Singh', 'Squad 10'],
  ['Vinod Das', 'Squad 10'],
  ['Chitra Bhat', 'Squad 10'],
  ['Rohit Agarwal', 'Squad 10'],
  ['Kalyani Hegde', 'Squad 10'],
];

export const employees: Employee[] = [
  admin,
  ...b1Data.map(([name, squad], i) => ({
    id: `E${String(i + 2).padStart(3, '0')}`,
    name,
    squad,
    batch: 'B1' as const,
    isAdmin: false,
  })),
  ...b2Data.map(([name, squad], i) => ({
    id: `E${String(i + 42).padStart(3, '0')}`,
    name,
    squad,
    batch: 'B2' as const,
    isAdmin: false,
  })),
];

export function findEmployee(id: string): Employee | undefined {
  return employees.find((e) => e.id === id.toUpperCase());
}
