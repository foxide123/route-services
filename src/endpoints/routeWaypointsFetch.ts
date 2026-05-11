import { OpenAPIRoute } from "chanfana";
import { routeService } from "../RouteService";
import { AppContext } from "../types";

const gpxPath = `https://pub-da6996f7034649bdbaff5d4fe21fbc2f.r2.dev/Lemkivska-Kobiouka-Bikepacking-Route.gpx`

export class RouteWaypointsFetch extends OpenAPIRoute{
    async handle(c: AppContext){
        return await routeService.getFeatureGeojson(gpxPath);
    }
}