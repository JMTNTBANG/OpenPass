import express from "express"
import { db, getAsync, runAsync, createUser, createSession, User } from '../main'

const router: express.Router = express.Router()

router.post("/register", async (_req, _res) => {
    try {
        const {Username, Password} = _req.body;
        const dbOutput = await getAsync("SELECT * FROM Users WHERE Username = ?", [Username])
        if (dbOutput === undefined) {
            const user = await createUser(Username, Password);
            const session = await createSession(user)
            _res.send({session: session, user: user})
        } else {
            _res.status(409).send({error: "Username already exists"})
        }
    } catch (error) {
        console.error(error)
        _res.status(500).send("Internal Server Error")
    }
})

router.post("/login", async (_req, _res) => {
    try {
        const {Username, Password} = _req.body;
        const dbOutput = await getAsync("SELECT * FROM Users WHERE Username = ? AND Password = ?", [Username, Password])
        if (dbOutput !== undefined) {
            const user = new User(dbOutput)
            const session = await createSession(user)
            _res.send({session: session, user: user})
        } else {
            _res.status(400).send({error: "User not found"})
        }
    } catch (error) {
        console.error(error)
        _res.status(500).send("Internal Server Error")
    }
})

export default router