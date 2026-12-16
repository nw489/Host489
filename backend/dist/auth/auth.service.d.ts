export interface User {
    id: number;
    username: string;
    password: string;
    role: 'user' | 'admin';
    createdAt: string;
}
export declare class AuthService {
    private readonly usersFilePath;
    private readonly ADMIN_USERNAME;
    private readonly ADMIN_PASSWORD;
    constructor();
    private getUsers;
    private saveUsers;
    register(username: string, password: string): User;
    login(username: string, password: string): User;
    getAllUsers(): {
        id: number;
        username: string;
        role: "user" | "admin";
        createdAt: string;
    }[];
    getUserById(id: number): User | undefined;
    deleteUser(id: number): {
        success: boolean;
    };
}
