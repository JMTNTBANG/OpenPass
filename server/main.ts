import express from "express";
import sqlite3 from "sqlite3";
import fs from "node:fs"
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename)


interface PromisifiedGet {
    (sql: string, params?: any[]): Promise<any>;
}
const getAsync: PromisifiedGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
};
interface PromisifiedAll {
    (sql: string, params?: any[]): Promise<any>;
}
const allAsync: PromisifiedAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
};
interface PromisifiedRun {
    (sql: string): Promise<any>;
}
const runAsync: PromisifiedRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, (err) => {
            if (err) {
                reject(err);
            } else {
                resolve(true);
            }
        });
    });
};


interface UserData {
    UserID: number
    Username: string
    Password: string
    DateCreated: string | Date
}
class User implements UserData{
    UserID: number;
    Username: string;
    Password: string;
    DateCreated: Date;
    constructor(dbOutput: unknown) {
        if (
            typeof dbOutput === 'object' && dbOutput !== null &&
            'UserID' in dbOutput && typeof (dbOutput as any).UserID === 'number' &&
            'Username' in dbOutput && typeof (dbOutput as any).Username === 'string' &&
            'Password' in dbOutput && typeof (dbOutput as any).Password === 'string' &&
            'DateCreated' in dbOutput
        ) {
            const userData = dbOutput as UserData;

            this.UserID = userData.UserID;
            this.Username = userData.Username;
            this.Password = userData.Password;

            if (typeof userData.DateCreated === 'string') {
                this.DateCreated = new Date(userData.DateCreated);
            } else {
                this.DateCreated = userData.DateCreated;
            }

        } else {
            throw new Error("Not A User");
        }
    }
}
async function createUser(username: string, password: string): Promise<User> {
    return new Promise(async (resolve, reject) => {
        const idLocation = await getAsync('SELECT * FROM IDLocation WHERE "Table" = ?', ["Users"]);
        let id: number;
        if (typeof(idLocation.Location) === "number") id = idLocation.Location; else throw Error("Not a Location");
        await getAsync('UPDATE IDLocation SET Location = ? WHERE "Table" = ?', [id + 1, "Users"])
        resolve(new User(await getAsync('INSERT INTO Users (UserID, Username, Password) VALUES (?, ?, ?) RETURNING *', [id, username, password])))
    })
}

interface SessionData {
    SessionID: number;
    UserID: number;
    UUID: string;
    Expiration: string | Date;
    DateCreated: string | Date;
}
class Session implements SessionData {
    SessionID: number;
    UserID: number;
    UUID: string;
    Expiration: Date;
    DateCreated: Date;
    constructor(dbOutput: unknown) {
        if (
            typeof dbOutput === 'object' && dbOutput !== null &&
            'SessionID' in dbOutput && typeof (dbOutput as any).SessionID === 'number' &&
            'UserID' in dbOutput && typeof (dbOutput as any).UserID === 'number' &&
            'UUID' in dbOutput && typeof (dbOutput as any).UUID === 'string' &&
            'Expiration' in dbOutput &&
            "DateCreated" in dbOutput
        ) {
            const sessionData = dbOutput as SessionData;

            this.SessionID = sessionData.SessionID;
            this.UserID = sessionData.UserID;
            this.UUID = sessionData.UUID;

            if (typeof sessionData.Expiration === 'string') {
                this.Expiration = new Date(sessionData.Expiration);
            } else {
                this.Expiration = sessionData.Expiration;
            }

            if (typeof sessionData.DateCreated === 'string') {
                this.DateCreated = new Date(sessionData.DateCreated);
            } else {
                this.DateCreated = sessionData.DateCreated;
            }

        } else {
            throw new Error("Not A Session");
        }
    }
}
async function createSession(user: User): Promise<Session> {
    return new Promise(async (resolve, reject) => {
        const idLocation = await getAsync('SELECT * FROM IDLocation WHERE "Table" = ?', ["Sessions"]);
        let id: number;
        if (typeof(idLocation.Location) === "number") id = idLocation.Location; else throw Error("Not a Location");
        await getAsync('UPDATE IDLocation SET Location = ? WHERE "Table" = ?', [id + 1, "Sessions"])
        resolve(new Session(await getAsync('INSERT INTO Sessions (SessionID, UserID, UUID, Expiration) VALUES (?, ?, ?, ?) RETURNING *', [id, user.UserID, crypto.randomUUID(), Date.now() + 3600000])))
    })
}

interface VaultData {
    VaultID: number;
    VaultName: string;
    UserID: number;
    DateCreated: string | Date;
}
class Vault implements VaultData {
    VaultID: number;
    VaultName: string;
    UserID: number;
    DateCreated: Date;
    constructor(dbOutput: unknown) {
        if (
            typeof dbOutput === 'object' && dbOutput !== null &&
            'VaultID' in dbOutput && typeof (dbOutput as any).VaultID === 'number' &&
            'VaultName' in dbOutput && typeof (dbOutput as any).VaultName === 'string' &&
            'UserID' in dbOutput && typeof (dbOutput as any).UserID === 'string' &&
            'DateCreated' in dbOutput
        ) {
            const vaultData = dbOutput as VaultData;

            this.VaultID = vaultData.VaultID;
            this.VaultName = vaultData.VaultName;
            this.UserID = vaultData.UserID;

            if (typeof vaultData.DateCreated === 'string') {
                this.DateCreated = new Date(vaultData.DateCreated);
            } else {
                this.DateCreated = vaultData.DateCreated;
            }

        } else {
            throw new Error("Not A Vault");
        }
    }
}
async function createVault(name: string, user: User): Promise<Vault> {
    return new Promise(async (resolve, reject) => {
        const idLocation = await getAsync('SELECT * FROM IDLocation WHERE "Table" = ?', ["Vaults"]);
        let id: number;
        if (typeof(idLocation.Location) === "number") id = idLocation.Location; else throw Error("Not a Location");
        await getAsync('UPDATE IDLocation SET Location = ? WHERE "Table" = ?', [id + 1, "Vaults"])
        resolve(new Vault(await getAsync('INSERT INTO Vaults (VaultID, VaultName, UserID) VALUES (?, ?, ?) RETURNING *', [id, name, user.UserID])))
    })
}


interface LoginData {
    LoginID: number;
    LoginName: string;
    LoginURL: string;
    LoginUsername: string;
    LoginPassword: string;
    VaultID: number;
    DateCreated: string | Date;
}
class Login implements LoginData {
    LoginID: number;
    LoginName: string;
    LoginURL: string;
    LoginUsername: string;
    LoginPassword: string;
    VaultID: number;
    DateCreated: Date;
    constructor(dbOutput: unknown) {
        if (
            typeof dbOutput === 'object' && dbOutput !== null &&
            'LoginID' in dbOutput && typeof (dbOutput as any).LoginID === 'number' &&
            'LoginName' in dbOutput && typeof (dbOutput as any).LoginName === 'string' &&
            'LoginURL' in dbOutput && typeof (dbOutput as any).LoginURL === 'string' &&
            'LoginUsername' in dbOutput && typeof (dbOutput as any).LoginUsername === 'string' &&
            'LoginPassword' in dbOutput && typeof (dbOutput as any).LoginPassword === 'string' &&
            'VaultID' in dbOutput && typeof (dbOutput as any).VaultID === 'number' &&
            'DateCreated' in dbOutput
        ) {
            const loginData: LoginData = dbOutput as LoginData;

            this.LoginID = loginData.LoginID;
            this.LoginName = loginData.LoginName;
            this.LoginURL = loginData.LoginURL;
            this.LoginUsername = loginData.LoginUsername;
            this.LoginPassword = loginData.LoginPassword;
            this.VaultID = loginData.VaultID;

            if (typeof loginData.DateCreated === 'string') {
                this.DateCreated = new Date(loginData.DateCreated);
            } else {
                this.DateCreated = loginData.DateCreated;
            }

        } else {
            throw new Error("Not A Login");
        }
    }
}
async function createLogin(name: string, loginInfo: {url: string, username: string, password: string}, vault: Vault): Promise<Login> {
    return new Promise(async (resolve, reject) => {
        const idLocation = await getAsync('SELECT * FROM IDLocation WHERE "Table" = ?', ["Logins"]);
        let id: number;
        if (typeof(idLocation.Location) === "number") id = idLocation.Location; else throw Error("Not a Location");
        await getAsync('UPDATE IDLocation SET Location = ? WHERE "Table" = ?', [id + 1, "Logins"])
        resolve(new Login(await getAsync('INSERT INTO Logins (LoginID, LoginName, URL, Username, Password, VaultID) VALUES (?, ?, ?, ?, ?, ?) RETURNING *', [id, name, loginInfo.url, loginInfo.username, loginInfo.password, vault.VaultID])))
    })
}


const server: express.Application = express();
server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(express.static(`${__dirname}static`));
server.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, PUT");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    next();
});
const port: number = 80;
const endpoint: string = "/"
const initialized: boolean = fs.existsSync('server/database.db')

const db: sqlite3.Database = new sqlite3.Database("server/database.db");

if (!initialized) {
    try {
        await runAsync("CREATE TABLE IDLocation ( 'Table' VARCHAR(255) PRIMARY KEY, Location INT DEFAULT 0 )")
        await runAsync("INSERT INTO IDLocation ('Table') VALUES ('Users')")
        await runAsync("INSERT INTO IDLocation ('Table') VALUES ('Sessions')")
        await runAsync("INSERT INTO IDLocation ('Table') VALUES ('Vaults')")
        await runAsync("INSERT INTO IDLocation ('Table') VALUES ('Logins')")
        await runAsync("CREATE TABLE Users ( UserID INT PRIMARY KEY, Username VARCHAR(255), Password VARCHAR(255), DateCreated DATETIME DEFAULT current_timestamp )")
        await runAsync("CREATE TABLE Sessions ( SessionID INT PRIMARY KEY, UserID INT, UUID VARCHAR(255), Expiration DATETIME, DateCreated DATETIME DEFAULT current_timestamp )")
        await runAsync("CREATE TABLE Vaults ( VaultID INT PRIMARY KEY, VaultName VARCHAR(255), UserID INT, DateCreated DATETIME DEFAULT current_timestamp )")
        await runAsync("CREATE TABLE Logins ( LoginID INT PRIMARY KEY, LoginName VARCHAR(255), URL VARCHAR(255), Username VARCHAR(255), Password VARCHAR(255), VaultID INT, DateCreated DATETIME DEFAULT current_timestamp )")
    } catch (error) {
        console.log(error);
    }}

// Retrieve Passwords
server.get(endpoint, (_req, _res) => {
    _res.send("GET Response");
})

// Authentication
server.post(endpoint, async (_req, _res) => {
    if (_req.body.login) {
        const {Username, Password} = _req.body.login;
        const dbOutput = await getAsync("SELECT * FROM Users WHERE Username = ? AND Password = ?", [Username, Password])
        if (dbOutput !== undefined) {
            const user = new User(dbOutput)
            const session = await createSession(user)
            _res.send({session: session, user: user})
        } else {
            _res.status(400).send({error: "User not found"})
        }
    } else if (_req.body.register) {
        const {Username, Password} = _req.body.register;
        const dbOutput = await getAsync("SELECT * FROM Users WHERE Username = ?", [Username])
        if (dbOutput === undefined) {
            const user = await createUser(Username, Password);
            const session = await createSession(user)
            _res.send({session: session, user: user})
        } else {
            _res.status(400).send({error: "Username already exists"})
        }
    }
})

// Password Creation
server.put(endpoint, (_req, _res) => {
    _res.send("PUT Response");
})

// Password Removal
server.delete(endpoint, (_req, _res) => {
    _res.send("DELETE Response");
})

server.listen(port, () => {
    console.log(`Server Ready`)
})