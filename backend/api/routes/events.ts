import express from 'express';
import { authorizeRoles, verifyToken } from '../libs/headers';
const router = express.Router();
const eventService = require('../services/events');
import { getAccessToken } from '../libs/notifications';


router.get('/getEvents', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        let id = bearer.data.id_empresa;
        
        res.status(201).json(await eventService.getEvents(id));
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});


router.get('/getEventsDay', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        let id = bearer.data.id_empresa;
        let date = req.query.date;
        res.status(201).json(await eventService.getEventsOfDay(id, date));
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

router.put('/assignRepartidor', verifyToken, authorizeRoles(['Administrador']), async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        const idEmpresa = Number(bearer.data.id_empresa);
        const idUsuario = Number(bearer.data.id_usuario);
        const response = await eventService.assignRepartidor(idEmpresa, idUsuario, req.body ?? {});
        res.status(response.code).json(response.data);
    } catch (err: any) {
        console.error(`Error assignRepartidor`, err.message);
        next(err);
    }
});

router.get('/getDetail', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let id = req.query.id;
        res.status(201).json(await eventService.getDetails(id));
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

router.get('/available', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        let id = bearer.data.id_empresa;

        let date = req.query.date;
        res.status(201).json(await eventService.availiable(id, date));
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

router.post('/add', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const body = req.body;
        const bearer: any = req.authPayload;
        let id = bearer.data.id_empresa;
        let idUsuario = bearer.data.id_usuario;
        const response = await eventService.addEvent(body, id, idUsuario)
        res.status(response).json();
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
}); 

router.put('/observaciones', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let body = req.body
        res.status(201).json(await eventService.updateObvs(body));
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

router.put('/status', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let id = req.query.id
        let delivered = req.query.delivered
        let recolected = req.query.recolected
        const bearer: any = req.authPayload;
        let idUsuario = bearer.data.id_usuario;
        const response = await eventService.changeStatus(id, delivered, recolected, idUsuario);
        res.status(response.code).json(response.data);
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});
router.put('/ubication', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        let idUsuario = bearer.data.id_usuario;
        let id = req.query.id
        let body = req.body
        console.log('body', body, 'id', id);
        
        const response = await eventService.addUrltoEvent(body, id, idUsuario);
        res.status(response).json(response);
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});
router.put('/descuento', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        const idUsuario = bearer.data.id_usuario;
        const id = Number(req.query.id);
        const response = await eventService.updateDiscount(id, req.body.descuento, idUsuario);
        res.status(response.code).json(response);
    } catch (err: any) {
        console.error(`Error while updating event discount `, err.message);
        next(err);
    }
});
router.put('/flete', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        let idUsuario = bearer.data.id_usuario;
        let id = req.query.id
        let body = req.body
        const response = await eventService.addFlete(body, id, idUsuario);
        res.status(response).json(response);
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

router.post('/:id/design-draft', verifyToken, async function (req: any, res: any, next: any) {
    try {
        const bearer: any = req.authPayload;
        const idUsuario = Number(bearer?.data?.id_usuario);
        const idEmpresa = Number(bearer?.data?.id_empresa);
        const idEvent = Number(req.params.id);
        const response = await eventService.saveDesignDraft(idEvent, idEmpresa, idUsuario, req.body ?? {});
        res.status(response.code).json(response.data);
    } catch (err: any) {
        console.error(`Error while saving event draft`, err.message);
        next(err);
    }
});

router.post('/additems', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let body = req.body
        const bearer: any = req.authPayload;
        let idUsuario = bearer.data.id_usuario;
        
        const response = await eventService.addItems(body, idUsuario);
        const code = typeof response === 'number' ? response : response.code;
        const payload = typeof response === 'number' ? {} : response;
        
        res.status(code).json(payload);
    } catch (err: any) {
        console.error(`Error while adding items to event`, err.message);
        next(err);
    }
}); 

router.post('/edit', verifyToken, async function (req: any, res: any, next: any) {
    try {
        
        const bearer: any = req.authPayload;
        let idUsuario = bearer.data.id_usuario;
        let body = req.body
        
        const response = await eventService.editEvent(body, idUsuario);
        
        res.status(response.code).json(response);
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
}); 

router.delete('/remove', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let id = req.query.id
        console.log('id', id);
        

        const response = await eventService.remove(id);
        res.status(response).json(response);
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
}); 

router.delete('/removeitem', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let id = req.query.id
        const id_mob = req.query.id_mob
        const bearer: any = req.authPayload;
        let idUsuario = bearer.data.id_usuario;

        const response = await eventService.removeItem(id, id_mob, idUsuario);
        
        res.status(response).json();
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

router.get('/not', verifyToken, async function (req: any, res: any, next: any) {
    try {
        let message = req.query.message
        const title = req.query.title
        const idCompany = req.query.idCompany
        const id = req.query.idUsuario
        const access_token = await getAccessToken();

        const response = await eventService.sendNotification(message, title, idCompany, id, access_token);
        
        res.status(response.code).json(response);
    } catch (err: any) {
        console.error(`Error while getting enarm students info `, err.message);
        next(err);
    }
});

module.exports = router;