const authService = require('../services/authService');

//POST 201
async function register(req, res, next) {
    try{
        const user = await authService.register(req.body);
        res.status(201).json(user);
    } catch (error) {
        next(error); //errorhandler
    }
}

//POST 200
async function login(req, res, next) {
    try{
        const resultado = await authService.login(req.body);
        res.json(resultado);
    } catch (error) {
        next(error); 
    }
}

//GET 200 usuario de la sesion
async function me(req, res, next) {
    try{
        const user = await authService.me(req.user.id);
        res.json(user);
    } catch (error) {
        next(error);
    }
}

module.exports = { register, login, me };