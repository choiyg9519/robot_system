import express from 'express'

export default function (req: express.Request, res: express.Response, data?: any) {


    const body = data

    res.send(body)
}