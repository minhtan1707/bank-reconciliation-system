import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns import-service health', () => {
    const controller: HealthController = new HealthController();
    const actualHealth = controller.getHealth();
    expect(actualHealth).toEqual({
      status: 'ok',
      service_name: 'import-service',
    });
  });
});
