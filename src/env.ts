import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
    MONGODB_URI:{},
	BETTER_AUTH_SECRET: {},
    BETTER_AUTH_URL: {},
    PUBLIC_CARTO_API_KEY:{public:true},
    PUBLIC_GEOAPIFY_API_KEY:{public:true},
    ORIGIN: {}
});