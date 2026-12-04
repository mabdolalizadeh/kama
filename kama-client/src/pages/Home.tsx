import Button from "../components/common/Button";
import BaseLayout from "../layouts/BaseLayout";

export default function Home() {
    return (
        <BaseLayout>
            <Button
                onClick={() => {return;}}
            >
                کلیکم کن!
            </Button>
        </BaseLayout>
    )
}