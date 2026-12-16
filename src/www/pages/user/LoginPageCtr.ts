import { HttpUser } from '@plug/user/dto/HttpUser';
import { User } from '@plug/user/dto/UserSession';
import { pageProgress } from '@www/controls/PageProgress';

export class LoginPageCtr {

    model = {
        disabled: false,
        error: '',
        form: {
            email: '',
            password: '',
        }
    }

    @mask.deco.refElement('form')
    form: HTMLFormElement

    @mask.deco.slotPrivate()
    async onSubmit (event) {

        event.stopPropagation();
        event.preventDefault();

        if (this.form.checkValidity() === false) {
            this.form.reportValidity();
            return;
        }
        pageProgress.show();


        try {
            let resp = await axios.post('/api/v1/account/login', {
                ...this.model.form
            });
            if (resp instanceof Error) {
                throw new Error((resp as any).response?.data?.error || resp.message || resp.status);
            }
            let { user, token } = resp.data;

            HttpUser.saveUser(new User(user), token);
            window.location.href = '/';

        } catch (error) {
            let message = error.message;
            this.model.error = message;
        } finally {
            pageProgress.hide();
            this.model.disabled = false;
        }
    }
}
