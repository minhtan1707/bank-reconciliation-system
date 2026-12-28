import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns transaction-service health', () => {
    const controller: HealthController = new HealthController();
    const actualHealth = controller.getHealth();
    expect(actualHealth).toEqual({
      status: 'ok',
      service_name: 'transaction-service',
    });
  });
});
