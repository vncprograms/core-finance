import { NextRequest, NextResponse } from 'next/server';
import { SubscriptionService } from './subscription-service';

export interface SubscriptionCheckOptions {
  requiredFeature?: keyof import('./subscription-service').SubscriptionLimits;
  requiredPlan?: 'premium';
  checkLimits?: boolean;
  action?: 'create_account' | 'create_budget' | 'create_goal' | 'export_data';
}


export async function checkSubscription(
  userId: string,
  options: SubscriptionCheckOptions = {}
): Promise<{ allowed: boolean; reason?: string; subscription?: unknown }> {
  try {
    const subscription = await SubscriptionService.getUserSubscription(userId);
    
    if (!subscription) {
      const freeSubscription = {
        planName: 'free',
        status: 'active',
        isActive: true,
      };

      if (options.requiredPlan === 'premium') {
        return {
          allowed: false,
          reason: 'This feature requires a Premium subscription. Please upgrade your plan.',
          subscription: freeSubscription,
        };
      }

      if (options.requiredFeature) {
        const hasFeature = await SubscriptionService.canAccessFeature(userId, options.requiredFeature);
        if (!hasFeature) {
          return {
            allowed: false,
            reason: `This feature is not available in your current plan. Please upgrade to access ${options.requiredFeature}.`,
            subscription: freeSubscription,
          };
        }
      }

      if (options.action) {
        const canPerform = await SubscriptionService.canPerformAction(userId, options.action);
        if (!canPerform) {
          const limits = await SubscriptionService.getSubscriptionLimits(userId);
          let limitMessage = 'You have reached the limit for this action.';

          switch (options.action) {
            case 'create_account':
              limitMessage = `You can only connect up to ${limits.maxAccounts} accounts in your current plan.`;
              break;
            case 'create_budget':
              limitMessage = `You can only create up to ${limits.maxBudgets} budgets in your current plan.`;
              break;
            case 'create_goal':
              limitMessage = `You can only create up to ${limits.maxGoals} goals in your current plan.`;
              break;
          }

          return {
            allowed: false,
            reason: limitMessage,
            subscription: freeSubscription,
          };
        }
      }

      return {
        allowed: true,
        subscription: freeSubscription,
      };
    }

    if (!subscription.isActive) {
      return {
        allowed: false,
        reason: 'Your subscription is not active. Please renew to continue.',
        subscription,
      };
    }

    if (options.requiredPlan) {
      const planHierarchy = { free: 0, premium: 1 };
      const userPlanLevel = planHierarchy[subscription.planName] ?? 0;
      const requiredPlanLevel = planHierarchy[options.requiredPlan] ?? 1;

      if (userPlanLevel < requiredPlanLevel) {
        return {
          allowed: false,
          reason: `This feature requires a Premium subscription. Please upgrade your plan.`,
          subscription,
        };
      }
    }

    if (options.requiredFeature) {
      const hasFeature = await SubscriptionService.canAccessFeature(userId, options.requiredFeature);
      if (!hasFeature) {
        return {
          allowed: false,
          reason: `This feature is not available in your current plan. Please upgrade to access ${options.requiredFeature}.`,
          subscription,
        };
      }
    }

    if (options.action) {
      const canPerform = await SubscriptionService.canPerformAction(userId, options.action);
      if (!canPerform) {
        const limits = await SubscriptionService.getSubscriptionLimits(userId);
        let limitMessage = 'You have reached the limit for this action.';
        
        switch (options.action) {
          case 'create_account':
            limitMessage = `You can only connect up to ${limits.maxAccounts} accounts in your current plan.`;
            break;
          case 'create_budget':
            limitMessage = `You can only create up to ${limits.maxBudgets} budgets in your current plan.`;
            break;
          case 'create_goal':
            limitMessage = `You can only create up to ${limits.maxGoals} goals in your current plan.`;
            break;
        }

        return {
          allowed: false,
          reason: limitMessage,
          subscription,
        };
      }
    }

    return {
      allowed: true,
      subscription,
    };
  } catch (error) {
    console.error('Error checking subscription:', error);
    return {
      allowed: false,
      reason: 'An error occurred while checking your subscription status.',
    };
  }
}


export function withSubscriptionCheck(
  handler: (req: NextRequest, context: { subscription: unknown }) => Promise<NextResponse>,
  options: SubscriptionCheckOptions = {}
) {
  return async (req: NextRequest, context: { params: any }) => {
    try {
      const userId = req.headers.get('x-user-id') || context.params?.userId;
      
      if (!userId) {
        return NextResponse.json(
          { error: 'User not authenticated' },
          { status: 401 }
        );
      }

      const { allowed, reason, subscription } = await checkSubscription(userId, options);
      
      if (!allowed) {
        return NextResponse.json(
          { 
            error: 'Subscription required',
            message: reason,
            subscription: subscription ? {
              planName: (subscription as any).planName,
              status: (subscription as any).status,
              isActive: (subscription as any).isActive,
            } : null,
          },
          { status: 403 }
        );
      }

      return handler(req, { subscription });
    } catch (error) {
      console.error('Error in subscription middleware:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  };
}


export function useSubscriptionCheck() {
  const checkFeature = async (_feature: keyof import('./subscription-service').SubscriptionLimits) => {
    return { allowed: true, reason: '' };
  };

  const checkAction = async (_action: 'create_account' | 'create_budget' | 'create_goal' | 'export_data') => {
    return { allowed: true, reason: '' };
  };

  return {
    checkFeature,
    checkAction,
  };
}
